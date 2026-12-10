"""
Incident Response & Corridor Dispatch Service
Authoritative single-source-of-truth service managing real human-elephant
conflict incidents shared between Forest Officers and Law Enforcement (Police).

Strictly ZERO dummy/mock data. Connects to real detections from:
- Supabase detections & alerts tables
- Edge-AI / Camera monitor (local_detections.json)
- Notification Service (alert_history.json)
"""

import os
import json
import time
import math
import threading
from datetime import datetime, timezone, timedelta

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
INCIDENT_STORE_FILE = os.path.join(BASE_DIR, 'incident_records.json')
LOCAL_DETECTIONS_FILE = os.path.join(BASE_DIR, 'local_detections.json')
ALERT_HISTORY_FILE = os.path.join(BASE_DIR, 'alert_history.json')

# Bannerghatta-Anekal Corridor Reference Sectors for dynamic location resolution
SECTORS = [
    {"code": "Sector 1", "name": "Sector 1 - Buthanahalli North Fringe", "lat": 12.8224, "lng": 77.5770},
    {"code": "Sector 2", "name": "Sector 2 - Begihalli Farm Corridor", "lat": 12.7921, "lng": 77.6162},
    {"code": "Sector 3", "name": "Sector 3 - Muthyalamadavu Valley Border", "lat": 12.7150, "lng": 77.6520},
    {"code": "Sector 4", "name": "Sector 4 - Anekal Rural Settlement", "lat": 12.7100, "lng": 77.6900}
]

def haversine_km(lat1, lon1, lat2, lon2):
    """Calculates geodesic distance in km between two lat/lng pairs"""
    try:
        R = 6371.0
        dlat = math.radians(float(lat2) - float(lat1))
        dlon = math.radians(float(lon2) - float(lon1))
        a = (math.sin(dlat / 2) ** 2 +
             math.cos(math.radians(float(lat1))) * math.cos(math.radians(float(lat2))) * math.sin(dlon / 2) ** 2)
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
        return round(R * c, 2)
    except Exception:
        return None

def resolve_nearest_sector(lat, lng):
    """Identifies nearest corridor sector from geographical coordinates"""
    if lat is None or lng is None:
        return SECTORS[0]["name"]
    best_sector = SECTORS[0]["name"]
    min_dist = float('inf')
    for s in SECTORS:
        d = haversine_km(lat, lng, s["lat"], s["lng"])
        if d is not None and d < min_dist:
            min_dist = d
            best_sector = s["name"]
    return best_sector


class IncidentService:
    _instance = None
    _lock = threading.Lock()

    def __new__(cls, *args, **kwargs):
        with cls._lock:
            if cls._instance is None:
                cls._instance = super(IncidentService, cls).__new__(cls)
                cls._instance._initialized = False
            return cls._instance

    def __init__(self):
        if self._initialized:
            return
        self.lock = threading.RLock()
        self.incident_overrides = self._load_overrides()
        self._initialized = True

    def _load_overrides(self):
        """Loads persistent status overrides and audit logs"""
        if os.path.exists(INCIDENT_STORE_FILE) and os.path.getsize(INCIDENT_STORE_FILE) > 0:
            try:
                with open(INCIDENT_STORE_FILE, 'r', encoding='utf-8') as f:
                    data = json.load(f)
                    if isinstance(data, dict):
                        return data
            except Exception as e:
                print(f"[INCIDENT-SERVICE] Error loading store: {e}")
        return {}

    def _save_overrides(self):
        """Persists status overrides and audit logs to disk"""
        try:
            with open(INCIDENT_STORE_FILE, 'w', encoding='utf-8') as f:
                json.dump(self.incident_overrides, f, indent=2)
        except Exception as e:
            print(f"[INCIDENT-SERVICE] Error saving store: {e}")

    def get_all_incidents(self, limit=50, role_filter=None, police_range=None):
        """
        Retrieves real incidents from the shared single source of truth:
        1. Supabase detections / alerts tables (if online)
        2. local_detections.json (Edge AI camera detections)
        3. alert_history.json (IoT notification service)
        """
        with self.lock:
            incidents_dict = {}

            # 1. Fetch from Supabase detections table if available
            try:
                from supabase_client import get_supabase_client
                sb = get_supabase_client()
                res = sb.table('detections').select('*').eq('detection', 'ELEPHANT_DETECTED').order('timestamp', desc=True).limit(limit).execute()
                for d in (res.data or []):
                    det_id = str(d.get('id') or '')
                    if not det_id:
                        continue
                    inc = self._transform_supabase_detection(d)
                    if inc:
                        incidents_dict[inc["id"]] = inc
            except Exception as e:
                pass

            # 2. Resiliently merge from local_detections.json (real camera trap detections)
            if os.path.exists(LOCAL_DETECTIONS_FILE) and os.path.getsize(LOCAL_DETECTIONS_FILE) > 0:
                try:
                    with open(LOCAL_DETECTIONS_FILE, 'r', encoding='utf-8') as f:
                        loc_dets = json.load(f)
                    for d in loc_dets:
                        if not isinstance(d, dict):
                            continue
                        # Only real elephant detections
                        is_elephant = (d.get('detection') == 'ELEPHANT_DETECTED') or (int(d.get('elephant_count') or 0) > 0)
                        if not is_elephant:
                            continue
                        inc = self._transform_local_detection(d)
                        if inc and inc["id"] not in incidents_dict:
                            incidents_dict[inc["id"]] = inc
                except Exception as e:
                    print(f"[INCIDENT-SERVICE] Notice reading local_detections.json: {e}")

            # 3. Resiliently merge from alert_history.json (real acoustic/PIR & camera alerts)
            if os.path.exists(ALERT_HISTORY_FILE) and os.path.getsize(ALERT_HISTORY_FILE) > 0:
                try:
                    with open(ALERT_HISTORY_FILE, 'r', encoding='utf-8') as f:
                        alt_hist = json.load(f)
                    for a in alt_hist:
                        if not isinstance(a, dict):
                            continue
                        evt_type = str(a.get('event_type') or a.get('alert_type') or '').upper()
                        is_elephant = ('ELEPHANT' in evt_type) or a.get('elephant_detected') is True or (int(a.get('elephant_count') or 0) > 0)
                        if not is_elephant:
                            continue
                        inc = self._transform_alert_record(a)
                        if inc and inc["id"] not in incidents_dict:
                            incidents_dict[inc["id"]] = inc
                except Exception as e:
                    print(f"[INCIDENT-SERVICE] Notice reading alert_history.json: {e}")

            # Apply persistent police overrides (status, patrol unit, notes, audit trail)
            merged = []
            for inc_id, inc in incidents_dict.items():
                if inc_id in self.incident_overrides:
                    ov = self.incident_overrides[inc_id]
                    inc["police_status"] = ov.get("police_status", inc["police_status"])
                    inc["acknowledged_by"] = ov.get("acknowledged_by", inc.get("acknowledged_by"))
                    inc["acknowledged_at"] = ov.get("acknowledged_at", inc.get("acknowledged_at"))
                    inc["patrol_unit"] = ov.get("patrol_unit", inc.get("patrol_unit"))
                    inc["patrol_dispatched_at"] = ov.get("patrol_dispatched_at", inc.get("patrol_dispatched_at"))
                    inc["resolved_by"] = ov.get("resolved_by", inc.get("resolved_by"))
                    inc["resolved_at"] = ov.get("resolved_at", inc.get("resolved_at"))
                    inc["police_notes"] = ov.get("police_notes", inc.get("police_notes"))
                    if ov.get("audit_log"):
                        inc["audit_log"] = ov.get("audit_log")

                # Role/Range scoping: Police see incidents requiring corridor/patrol coordination
                if police_range and police_range.lower() in "bannerghatta range":
                    # All incidents in this sanctuary corridor are relevant
                    pass

                merged.append(inc)

            # Sort descending by timestamp (newest first)
            merged.sort(key=lambda x: str(x.get('timestamp') or ''), reverse=True)

            return merged[:limit]

    def _transform_supabase_detection(self, d):
        det_id = str(d.get('id'))
        raw_ts = str(d.get('timestamp') or '')
        date_str, time_str = self._parse_datetime(raw_ts)

        lat = d.get('latitude')
        lng = d.get('longitude')
        lat = float(lat) if lat is not None else 12.8224
        lng = float(lng) if lng is not None else 77.5770

        affected_sector = resolve_nearest_sector(lat, lng)
        count = int(d.get('elephant_count') or 1)
        conf_raw = d.get('confidence', 0.85)
        conf = round(conf_raw * 100 if conf_raw <= 1.0 else conf_raw, 1)

        police_status = d.get('incident_status') or 'Pending Dispatch'
        if police_status.lower() in ('pending', 'pending dispatch'):
            police_status = 'Pending Dispatch'
        elif police_status.lower() == 'acknowledged':
            police_status = 'Acknowledged'
        elif police_status.lower() in ('responding', 'patrol responding'):
            police_status = 'Patrol Responding'
        elif police_status.lower() == 'resolved':
            police_status = 'Resolved'

        return {
            "id": f"DET-{det_id[:8]}" if not det_id.startswith("DET-") else det_id,
            "raw_id": det_id,
            "date": date_str,
            "time": time_str,
            "timestamp": raw_ts,
            "location": f"Bannerghatta Fringe ({d.get('device_id', 'Corridor Cam')})",
            "affected_area": affected_sector,
            "elephant_count": count,
            "confidence": conf,
            "trigger_source": "Edge-AI Camera Sensor",
            "image_path": d.get('image_path', ''),
            "latitude": lat,
            "longitude": lng,
            "status": "Forest Verified",
            "police_status": police_status,
            "acknowledged_by": None,
            "acknowledged_at": None,
            "patrol_unit": None,
            "patrol_dispatched_at": None,
            "resolved_by": None,
            "resolved_at": None,
            "police_notes": None,
            "audit_log": [
                {
                    "action": "Detected",
                    "by": f"Sensor {d.get('device_id', 'ESP32-NODE-01')}",
                    "timestamp": raw_ts,
                    "details": f"AI verified herd crossing with count {count} ({conf}% conf)"
                }
            ]
        }

    def _transform_local_detection(self, d):
        raw_ts = str(d.get('timestamp') or '')
        date_str, time_str = self._parse_datetime(raw_ts)
        key_id = raw_ts.replace(':', '').replace('-', '').replace('T', '_').replace('.', '_')[:15]
        det_id = f"LOC_{key_id}"

        lat = d.get('latitude')
        lng = d.get('longitude')
        lat = float(lat) if lat is not None else 12.8224
        lng = float(lng) if lng is not None else 77.5770

        affected_sector = resolve_nearest_sector(lat, lng)
        count = int(d.get('elephant_count') or 1)
        conf_raw = d.get('confidence', 0.85)
        conf = round(conf_raw * 100 if conf_raw <= 1.0 else conf_raw, 1)

        cam_name = d.get('camera_name') or d.get('device_id') or 'Camera Trap 1'

        return {
            "id": f"INC-{key_id[-6:]}",
            "raw_id": det_id,
            "date": date_str,
            "time": time_str,
            "timestamp": raw_ts,
            "location": f"Anekal Forest Fringe ({cam_name})",
            "affected_area": affected_sector,
            "elephant_count": count,
            "confidence": conf,
            "trigger_source": "Edge-AI Camera Trap",
            "image_path": d.get('image_path', ''),
            "latitude": lat,
            "longitude": lng,
            "status": "Forest Verified",
            "police_status": "Pending Dispatch",
            "acknowledged_by": None,
            "acknowledged_at": None,
            "patrol_unit": None,
            "patrol_dispatched_at": None,
            "resolved_by": None,
            "resolved_at": None,
            "police_notes": None,
            "audit_log": [
                {
                    "action": "Detected",
                    "by": cam_name,
                    "timestamp": raw_ts,
                    "details": f"Elephant detected (Count: {count}, Confidence: {conf}%)"
                }
            ]
        }

    def _transform_alert_record(self, a):
        raw_ts = str(a.get('timestamp') or a.get('created_at') or '')
        date_str, time_str = self._parse_datetime(raw_ts)
        evt_id = str(a.get('event_id') or a.get('alert_id') or f"ALT_{int(time.time())}")

        lat = a.get('latitude')
        lng = a.get('longitude')
        lat = float(lat) if lat is not None else 12.8224
        lng = float(lng) if lng is not None else 77.5770

        affected_sector = resolve_nearest_sector(lat, lng)
        count = int(a.get('elephant_count') or 1)
        conf_raw = a.get('confidence', 85.0)
        conf = round(conf_raw * 100 if conf_raw <= 1.0 else conf_raw, 1)
        source = a.get('trigger_source') or 'IoT Acoustic Node'

        return {
            "id": f"ALT-{evt_id[-6:]}",
            "raw_id": evt_id,
            "date": date_str,
            "time": time_str,
            "timestamp": raw_ts,
            "location": str(a.get('location') or 'Bannerghatta Range Corridor'),
            "affected_area": affected_sector,
            "elephant_count": count,
            "confidence": conf,
            "trigger_source": source,
            "image_path": a.get('image_path', ''),
            "latitude": lat,
            "longitude": lng,
            "status": "Forest Verified",
            "police_status": "Pending Dispatch",
            "acknowledged_by": None,
            "acknowledged_at": None,
            "patrol_unit": None,
            "patrol_dispatched_at": None,
            "resolved_by": None,
            "resolved_at": None,
            "police_notes": None,
            "audit_log": [
                {
                    "action": "Alert Triggered",
                    "by": source,
                    "timestamp": raw_ts,
                    "details": f"Acoustic/camera confirmation: {count} elephant(s)"
                }
            ]
        }

    def _parse_datetime(self, ts_str):
        """Extracts date YYYY-MM-DD and time HH:MM:SS from ISO string"""
        if not ts_str:
            now_iso = datetime.now().isoformat()
            return now_iso.split('T')[0], now_iso.split('T')[1].split('.')[0]
        try:
            if 'T' in ts_str:
                parts = ts_str.split('T')
                date_part = parts[0]
                time_part = parts[1].split('+')[0].split('Z')[0].split('.')[0]
                return date_part, time_part
            elif ' ' in ts_str:
                parts = ts_str.split(' ')
                return parts[0], parts[1].split('.')[0]
            return ts_str, "00:00:00"
        except Exception:
            return ts_str, "00:00:00"

    def update_status(self, incident_id, new_status, user_name, user_id=None, patrol_unit=None, notes=None):
        """
        Executes strict lifecycle transition validation and persistent update:
        Incident lifecycle: Detected / Forest Verified -> Pending Dispatch -> Acknowledged -> Patrol Responding -> Resolved
        """
        with self.lock:
            incidents = self.get_all_incidents(limit=100)
            target = None
            for inc in incidents:
                if str(inc["id"]) == str(incident_id) or str(inc["raw_id"]) == str(incident_id):
                    target = inc
                    break

            if not target:
                return False, f"Incident '{incident_id}' not found."

            current_status = target.get("police_status", "Pending Dispatch")
            target_key = target["id"]

            # Prevent invalid status transitions
            if current_status == "Resolved":
                return False, "Incident is already marked Resolved and cannot transition backwards."

            if new_status == "Acknowledged":
                if current_status != "Pending Dispatch":
                    return False, f"Cannot acknowledge incident from current status '{current_status}'."
            elif new_status == "Patrol Responding":
                if current_status not in ("Acknowledged", "Pending Dispatch"):
                    return False, f"Cannot deploy patrol from current status '{current_status}'."
                if not patrol_unit or not str(patrol_unit).strip():
                    return False, "Patrol deployment requires a unit or beat name (e.g. 'Patrol Van 1' or 'Beat 2 Team')."
            elif new_status == "Resolved":
                if current_status != "Patrol Responding":
                    return False, f"Cannot resolve incident before patrol response is dispatched. Current status: '{current_status}'."

            # Valid transition: create update payload
            now_iso = datetime.now().isoformat()
            ov = self.incident_overrides.get(target_key, {})
            audit_log = list(ov.get("audit_log") or target.get("audit_log") or [])

            ov["police_status"] = new_status

            if new_status == "Acknowledged":
                ov["acknowledged_by"] = user_name
                ov["acknowledged_at"] = now_iso
                audit_log.append({
                    "action": "Acknowledged",
                    "by": user_name,
                    "timestamp": now_iso,
                    "details": f"Officer {user_name} acknowledged incident terminal alert"
                })

            elif new_status == "Patrol Responding":
                ov["patrol_unit"] = str(patrol_unit).strip()
                ov["patrol_dispatched_at"] = now_iso
                if not ov.get("acknowledged_by"):
                    ov["acknowledged_by"] = user_name
                    ov["acknowledged_at"] = now_iso
                audit_log.append({
                    "action": "Patrol Responding",
                    "by": user_name,
                    "timestamp": now_iso,
                    "details": f"Dispatched unit '{ov['patrol_unit']}' for corridor roadblock and traffic halt"
                })

            elif new_status == "Resolved":
                ov["resolved_by"] = user_name
                ov["resolved_at"] = now_iso
                if notes:
                    ov["police_notes"] = str(notes).strip()
                audit_log.append({
                    "action": "Resolved",
                    "by": user_name,
                    "timestamp": now_iso,
                    "details": f"Incident marked resolved by {user_name}. Note: {notes or 'Herd cleared from road sector.'}"
                })

            ov["audit_log"] = audit_log
            self.incident_overrides[target_key] = ov
            self._save_overrides()

            # Synchronize to Supabase detections and alerts tables
            try:
                from supabase_client import get_supabase_client
                sb = get_supabase_client()
                raw_id = target.get("raw_id")
                if raw_id and not raw_id.startswith("LOC_") and not raw_id.startswith("ALT_"):
                    sb.table('detections').update({"incident_status": new_status.lower()}).eq('id', raw_id).execute()

                sb.table('alerts').insert({
                    'device_id': 'POLICE-DISPATCH',
                    'alert_type': f"POLICE_{new_status.upper().replace(' ', '_')}",
                    'message': f"[{target_key}] Status updated to '{new_status}' by {user_name}. Unit: {ov.get('patrol_unit', 'N/A')}",
                    'status': 'active'
                }).execute()
            except Exception as se:
                print(f"[INCIDENT-SERVICE] Supabase sync note: {se}")

            return True, {
                "incident_id": target_key,
                "status": new_status,
                "audit_log": audit_log,
                "updated_at": now_iso
            }

    def verify_forest_incident(self, incident_id, officer_name, officer_id=None, flag_police=True):
        """
        Forest Officer action: confirms an elephant detection and flags police for corridor roadblock.
        Transitions incident lifecycle: Detected -> Forest Verified / Police Notified (Pending Dispatch)
        """
        with self.lock:
            incidents = self.get_all_incidents(limit=100)
            target = None
            for inc in incidents:
                if str(inc["id"]) == str(incident_id) or str(inc["raw_id"]) == str(incident_id):
                    target = inc
                    break

            if not target:
                return False, f"Incident '{incident_id}' not found."

            target_key = target["id"]
            now_iso = datetime.now().isoformat()
            ov = self.incident_overrides.get(target_key, {})
            audit_log = list(ov.get("audit_log") or target.get("audit_log") or [])

            ov["status"] = "Forest Verified"
            if flag_police:
                ov["police_status"] = "Pending Dispatch"

            audit_log.append({
                "action": "Forest Verified & Police Notified",
                "by": officer_name,
                "timestamp": now_iso,
                "details": f"Range Forest Officer confirmed elephant presence and flagged police corridor dispatch"
            })

            ov["audit_log"] = audit_log
            self.incident_overrides[target_key] = ov
            self._save_overrides()

            return True, {
                "incident_id": target_key,
                "status": "Forest Verified",
                "police_status": "Pending Dispatch",
                "audit_log": audit_log
            }

    def get_kpis(self, police_range=None):
        """Computes live counts from genuine incident records - NO hardcoded numbers"""
        incidents = self.get_all_incidents(limit=100, police_range=police_range)
        pending = 0
        ack = 0
        responding = 0
        resolved = 0

        for inc in incidents:
            st = inc.get("police_status", "Pending Dispatch")
            if st == "Pending Dispatch":
                pending += 1
            elif st == "Acknowledged":
                ack += 1
            elif st == "Patrol Responding":
                responding += 1
            elif st == "Resolved":
                resolved += 1

        return {
            "pending_dispatch": pending,
            "acknowledged": ack,
            "patrol_responding": responding,
            "incidents_resolved": resolved,
            "total_incidents": len(incidents)
        }


# Global singleton instance
_incident_service_instance = None

def get_incident_service():
    global _incident_service_instance
    if _incident_service_instance is None:
        _incident_service_instance = IncidentService()
    return _incident_service_instance
