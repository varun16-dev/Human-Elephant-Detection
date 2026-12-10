/**
 * Villager Community Safety Portal - Production-Grade Client Controller
 * Human-Elephant Conflict Early Warning System
 * Developed for Karnataka Forest Department & Fringe Settlement Residents
 *
 * STRICT REAL DATA ONLY:
 * - Reads live status, genuine detections, and real alert history from backend.
 * - Handles honest states: LOADING, NO_DATA, STALE, ERROR, and 4-TIER (CLEAR/WATCH/ALERT/DANGER).
 * - Zero simulated data or dev switches.
 */

(function () {
  'use strict';

  // State Management
  const state = {
    selectedSector: 'Buthanahalli',
    currentLevel: 'LOADING',
    isStale: false,
    soundEnabled: localStorage.getItem('villager_sound_alert') === 'true',
    activeAlert: null,
    historyFilter: 'ALL',
    sosHolding: false,
    sosHoldTimer: null,
    sosHoldProgress: 0,
    pollIntervalMs: 30000,
    pollTimer: null,
    isOffline: !navigator.onLine,
    audioCtx: null,
    repTab: 'broadcast'
  };

  // DOM Elements cache
  let dom = {};

  function initDomElements() {
    dom = {
      offlineBar: document.getElementById('offline-notice-bar'),
      offlineTime: document.getElementById('offline-data-time'),
      banner: document.getElementById('villager-alert-banner'),
      alertIcon: document.getElementById('alert-icon'),
      alertTitle: document.getElementById('alert-title'),
      alertSubtitle: document.getElementById('alert-subtitle'),
      alertInstruction: document.getElementById('alert-instruction'),
      alertTimePill: document.getElementById('alert-time-pill'),
      staleWarning: document.getElementById('stale-warning-strip'),
      freshnessDetail: document.getElementById('freshness-detail-text'),
      
      // Detail strip
      detailLocation: document.getElementById('detail-location'),
      detailDistance: document.getElementById('detail-distance'),
      detailCount: document.getElementById('detail-count'),
      detailStatus: document.getElementById('detail-status'),
      guidanceMovement: document.getElementById('guidance-movement'),
      guidanceShelter: document.getElementById('guidance-shelter'),
      guidanceRoute: document.getElementById('guidance-route'),
      
      // Actions
      imSafeBtn: document.getElementById('btn-im-safe'),
      readAloudBtn: document.getElementById('btn-read-aloud'),
      soundToggleBtn: document.getElementById('btn-sound-toggle'),
      langToggleBtn: document.getElementById('btn-lang-toggle'),
      sectorSelect: document.getElementById('sector-selector'),
      
      // SOS
      sosBtn: document.getElementById('btn-sos-trigger'),
      sosProgress: document.getElementById('sos-progress-bar'),
      sosStatusCard: document.getElementById('sos-status-card'),
      sosStatusTime: document.getElementById('sos-status-time'),

      // Sightings
      sightingForm: document.getElementById('sighting-report-form'),
      sightingSector: document.getElementById('sighting-sector'),
      sightingCount: document.getElementById('sighting-count'),
      sightingTime: document.getElementById('sighting-time'),
      sightingPhoto: document.getElementById('sighting-photo'),
      sightingNotes: document.getElementById('sighting-notes'),
      sightingStatusMsg: document.getElementById('sighting-status-msg'),
      sightingRecentList: document.getElementById('sighting-recent-list'),

      // History
      historyFeed: document.getElementById('villager-alerts-feed'),
      historyFilters: document.querySelectorAll('.history-chip'),

      // Representative Tools
      repSection: document.getElementById('representative-tools-section'),
      repBroadcastMsg: document.getElementById('rep-broadcast-msg'),
      repBroadcastBtn: document.getElementById('btn-rep-broadcast'),
      repAcksContainer: document.getElementById('rep-acks-list-container'),
      repAckCount: document.getElementById('rep-ack-count'),
      repPendingCount: document.getElementById('rep-pending-count'),
      repNoteInput: document.getElementById('rep-note-input'),
      repNoteBtn: document.getElementById('btn-rep-note'),

      // Map & List
      mapSvgWrap: document.getElementById('map-svg-wrap'),
      btnToggleMap: document.getElementById('btn-toggle-map')
    };
  }

  // Web Speech API - Read Aloud
  function handleReadAloud() {
    if (!('speechSynthesis' in window)) {
      alert(currentLang === 'kn' ? 'ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಸೌಲಭ್ಯ ಲಭ್ಯವಿಲ್ಲ' : 'Speech synthesis not supported in this browser.');
      return;
    }

    window.speechSynthesis.cancel();

    let textToSpeak = '';
    const title = dom.alertTitle ? dom.alertTitle.textContent : '';
    const instruction = dom.alertInstruction ? dom.alertInstruction.textContent : '';
    textToSpeak = `${title}. ${instruction}`;

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = currentLang === 'kn' ? 'kn-IN' : 'en-IN';
    utterance.rate = 0.9;

    window.speechSynthesis.speak(utterance);
  }

  // Audio Synthesizer Beep for DANGER tier
  function playDangerBeep() {
    if (!state.soundEnabled) return;

    try {
      if (!state.audioCtx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        state.audioCtx = new AudioContext();
      }

      if (state.audioCtx.state === 'suspended') {
        state.audioCtx.resume();
      }

      const osc = state.audioCtx.createOscillator();
      const gain = state.audioCtx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(800, state.audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(400, state.audioCtx.currentTime + 0.35);

      gain.gain.setValueAtTime(0.3, state.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, state.audioCtx.currentTime + 0.35);

      osc.connect(gain);
      gain.connect(state.audioCtx.destination);

      osc.start();
      osc.stop(state.audioCtx.currentTime + 0.35);
    } catch (e) {
      console.warn('Audio synthesis notice:', e);
    }
  }

  function toggleSoundAlert() {
    state.soundEnabled = !state.soundEnabled;
    localStorage.setItem('villager_sound_alert', state.soundEnabled ? 'true' : 'false');
    updateSoundBtnState();
    if (state.soundEnabled && state.currentLevel === 'DANGER') {
      playDangerBeep();
    }
  }

  function updateSoundBtnState() {
    if (!dom.soundToggleBtn) return;
    if (state.soundEnabled) {
      dom.soundToggleBtn.classList.add('active');
      dom.soundToggleBtn.innerHTML = '<i class="fa-solid fa-volume-high"></i> ' + (currentLang === 'kn' ? 'ಧ್ವನಿ: ಆನ್' : 'Sound: ON');
    } else {
      dom.soundToggleBtn.classList.remove('active');
      dom.soundToggleBtn.innerHTML = '<i class="fa-solid fa-volume-xmark"></i> ' + (currentLang === 'kn' ? 'ಧ್ವನಿ: ಆಫ್' : 'Sound: OFF');
    }
  }

  // Fetch status from API
  async function loadPortalStatus() {
    try {
      const sector = state.selectedSector || 'Buthanahalli';
      const res = await fetch(`/api/villager/status?sector=${encodeURIComponent(sector)}`);
      if (!res.ok) throw new Error('Status HTTP error: ' + res.status);
      const data = await res.json();

      applyPortalState(data);
      localStorage.setItem('cached_villager_status', JSON.stringify({
        data,
        timestamp: new Date().toISOString()
      }));

      // Reset polling interval back to default on success
      state.pollIntervalMs = 30000;
    } catch (err) {
      console.warn('Network issue fetching live status.', err);
      if (localStorage.getItem('cached_villager_status')) {
        loadCachedStatusFallback();
      } else {
        renderErrorState();
      }
      // Exponential backoff up to 60s
      state.pollIntervalMs = Math.min(state.pollIntervalMs * 1.5, 60000);
    } finally {
      resetPollingTimer();
    }
  }

  function resetPollingTimer() {
    if (state.pollTimer) clearTimeout(state.pollTimer);
    state.pollTimer = setTimeout(loadPortalStatus, state.pollIntervalMs);
  }

  function renderErrorState() {
    state.currentLevel = 'ERROR';
    if (!dom.banner) return;

    dom.banner.className = 'villager-alert-banner tier-nodata';
    if (dom.staleWarning) dom.staleWarning.style.display = 'none';

    if (dom.alertIcon) {
      dom.alertIcon.innerHTML = '<i class="fa-solid fa-triangle-exclamation" style="color: #ef4444;"></i>';
    }
    if (dom.alertTitle) {
      dom.alertTitle.textContent = currentLang === 'kn' ? 'ಮಾಹಿತಿ ಸಂಪರ್ಕ ವಿಫಲವಾಗಿದೆ' : 'UNABLE TO LOAD LIVE DATA';
    }
    if (dom.alertSubtitle) {
      dom.alertSubtitle.textContent = currentLang === 'kn' ? 'ಸರ್ವರ್ ಅಥವಾ ನೆಟ್‌ವರ್ಕ್ ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ' : 'Server or network connection check required.';
    }
    if (dom.alertInstruction) {
      dom.alertInstruction.innerHTML = `${getI18n('error_live_data')} <button onclick="window.retryLiveStatus()" style="background:#38bdf8; color:#000; font-weight:700; border:none; border-radius:4px; padding:0.25rem 0.6rem; margin-left:0.5rem; cursor:pointer;">Retry</button>`;
      dom.alertInstruction.style.borderLeftColor = '#ef4444';
    }
    if (dom.alertTimePill) {
      dom.alertTimePill.innerHTML = '<i class="fa-solid fa-circle-exclamation"></i> Offline / Error';
    }

    if (dom.detailStatus) {
      dom.detailStatus.textContent = 'CONNECTION ERROR';
      dom.detailStatus.style.color = '#ef4444';
    }
  }

  window.retryLiveStatus = function() {
    loadPortalStatus();
  };

  function loadCachedStatusFallback() {
    const raw = localStorage.getItem('cached_villager_status');
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        applyPortalState(parsed.data);
        if (dom.offlineBar) {
          dom.offlineBar.style.display = 'flex';
          const dt = new Date(parsed.timestamp);
          if (dom.offlineTime) {
            dom.offlineTime.textContent = dt.toLocaleTimeString();
          }
        }
      } catch (e) {
        console.error('Failed reading cached status', e);
      }
    }
  }

  // Apply State to UI
  function applyPortalState(data) {
    if (!data) return;

    state.currentLevel = data.level || 'NO_DATA';
    state.isStale = data.is_stale || false;
    state.activeAlert = data.active_alert || null;

    // Danger beep trigger
    if (state.currentLevel === 'DANGER' && state.soundEnabled) {
      playDangerBeep();
    }

    // Render Banner
    renderAlertBanner(data);

    // Render Detail Strip
    renderDetailStrip(data);

    // Guidance (Direction, safe shelter, evacuation route)
    renderGuidance(data);

    // "I'm Safe" button state
    renderImSafeButton(data);

    // Update Proximity Map SVG
    renderProximityMap(data);

    // Render Community Broadcast & Sent History
    renderCommunityBroadcast(data.latest_broadcast);
    renderRepresentativeBroadcasts(data.broadcasts);
  }

  function renderCommunityBroadcast(bc) {
    const banner = document.getElementById('community-broadcast-banner');
    if (!banner) return;
    if (!bc || !bc.message) {
      banner.style.display = 'none';
      return;
    }
    banner.style.display = 'flex';
    const msgEl = document.getElementById('broadcast-message');
    const senderEl = document.getElementById('broadcast-sender');
    const timeEl = document.getElementById('broadcast-time');

    if (msgEl) {
      msgEl.textContent = currentLang === 'kn' && bc.message_kn ? bc.message_kn : bc.message;
    }
    if (senderEl) {
      senderEl.textContent = bc.sender || 'Settlement Representative';
    }
    if (timeEl) {
      timeEl.textContent = bc.time_display || 'Recent';
    }
  }

  function renderRepresentativeBroadcasts(list) {
    const container = document.getElementById('rep-sent-broadcasts-list');
    if (!container) return;
    if (!list || list.length === 0) {
      container.innerHTML = '<div style="font-size:0.8rem; color:#64748b; font-style:italic;">No broadcasts sent yet.</div>';
      return;
    }

    let html = '';
    list.slice(0, 5).forEach(b => {
      html += `
        <div class="rep-sent-item">
          <div style="display:flex; align-items:center; gap:0.5rem;">
            <i class="fa-solid fa-bullhorn" style="color:#38bdf8; font-size:0.85rem;"></i>
            <span class="rep-sent-msg">${escapeHtml(b.message)}</span>
          </div>
          <span class="rep-sent-time">${escapeHtml(b.time_display || 'Recent')}</span>
        </div>
      `;
    });
    container.innerHTML = html;
  }

  function renderAlertBanner(data) {
    if (!dom.banner) return;

    const level = state.currentLevel;
    const isStale = state.isStale;

    // Reset tier classes
    dom.banner.className = 'villager-alert-banner';

    if (level === 'NO_DATA') {
      dom.banner.classList.add('tier-nodata');
      if (dom.staleWarning) dom.staleWarning.style.display = 'none';

      if (dom.alertIcon) {
        dom.alertIcon.innerHTML = '<i class="fa-solid fa-tower-broadcast" style="color: #64748b;"></i>';
      }
      if (dom.alertTitle) {
        dom.alertTitle.textContent = getI18n('tier_nodata_title');
      }
      if (dom.alertSubtitle) {
        dom.alertSubtitle.textContent = getI18n('tier_nodata_subtitle');
      }
      if (dom.alertInstruction) {
        dom.alertInstruction.textContent = getI18n('tier_nodata_instruction');
        dom.alertInstruction.style.borderLeftColor = '#64748b';
      }
      if (dom.alertTimePill) {
        dom.alertTimePill.innerHTML = '<i class="fa-solid fa-tower-broadcast"></i> Telemetry active';
      }
      return;
    }

    if (isStale) {
      dom.banner.classList.add('tier-stale');
      if (dom.alertIcon) {
        dom.alertIcon.innerHTML = '<i class="fa-solid fa-triangle-exclamation" style="color: #94a3b8;"></i>';
      }
      if (dom.alertTitle) {
        dom.alertTitle.textContent = getI18n('tier_stale_title');
      }
      if (dom.alertSubtitle) {
        dom.alertSubtitle.textContent = getI18n('tier_stale_subtitle');
      }
      if (dom.alertInstruction) {
        dom.alertInstruction.textContent = data.instruction || getI18n('tier_stale_instruction');
        dom.alertInstruction.style.borderLeftColor = 'var(--tier-stale)';
      }
      if (dom.staleWarning) {
        dom.staleWarning.style.display = 'flex';
        dom.staleWarning.innerHTML = `
          <i class="fa-solid fa-triangle-exclamation" style="color: #f59e0b; font-size: 1.2rem;"></i>
          <span>${escapeHtml(data.stale_warning || getI18n('stale_banner_warning'))}</span>
        `;
      }
    } else {
      if (dom.staleWarning) dom.staleWarning.style.display = 'none';

      switch (level) {
        case 'DANGER':
          dom.banner.classList.add('tier-danger');
          if (dom.alertIcon) dom.alertIcon.innerHTML = '<i class="fa-solid fa-triangle-exclamation" style="color: #ef4444;"></i>';
          if (dom.alertTitle) dom.alertTitle.textContent = getI18n('tier_danger_title');
          if (dom.alertSubtitle) dom.alertSubtitle.textContent = getI18n('tier_danger_subtitle');
          if (dom.alertInstruction) {
            dom.alertInstruction.textContent = getI18n('tier_danger_instruction');
            dom.alertInstruction.style.borderLeftColor = 'var(--tier-danger)';
          }
          break;

        case 'ALERT':
          dom.banner.classList.add('tier-alert');
          if (dom.alertIcon) dom.alertIcon.innerHTML = '<i class="fa-solid fa-triangle-exclamation" style="color: #f97316;"></i>';
          if (dom.alertTitle) dom.alertTitle.textContent = getI18n('tier_alert_title');
          if (dom.alertSubtitle) dom.alertSubtitle.textContent = getI18n('tier_alert_subtitle');
          if (dom.alertInstruction) {
            dom.alertInstruction.textContent = getI18n('tier_alert_instruction');
            dom.alertInstruction.style.borderLeftColor = 'var(--tier-alert)';
          }
          break;

        case 'WATCH':
          dom.banner.classList.add('tier-watch');
          if (dom.alertIcon) dom.alertIcon.innerHTML = '<i class="fa-solid fa-eye" style="color: #eab308;"></i>';
          if (dom.alertTitle) dom.alertTitle.textContent = getI18n('tier_watch_title');
          if (dom.alertSubtitle) dom.alertSubtitle.textContent = getI18n('tier_watch_subtitle');
          if (dom.alertInstruction) {
            dom.alertInstruction.textContent = getI18n('tier_watch_instruction');
            dom.alertInstruction.style.borderLeftColor = 'var(--tier-watch)';
          }
          break;

        case 'CLEAR':
        default:
          dom.banner.classList.add('tier-clear');
          if (dom.alertIcon) dom.alertIcon.innerHTML = '<i class="fa-solid fa-circle-check" style="color: #10b981;"></i>';
          if (dom.alertTitle) dom.alertTitle.textContent = getI18n('tier_clear_title');
          if (dom.alertSubtitle) dom.alertSubtitle.textContent = getI18n('tier_clear_subtitle');
          if (dom.alertInstruction) {
            dom.alertInstruction.textContent = getI18n('tier_clear_instruction');
            dom.alertInstruction.style.borderLeftColor = 'var(--tier-clear)';
          }
          break;
      }
    }

    // Time pill
    if (dom.alertTimePill) {
      const mins = data.last_updated_mins;
      let timeText = '';
      if (mins === null || mins === undefined) {
        timeText = currentLang === 'kn' ? 'ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ' : 'No telemetry signal';
      } else if (mins === 0) {
        timeText = `${getI18n('last_updated')} ${getI18n('just_now')}`;
      } else {
        timeText = `${getI18n('last_updated')} ${mins} ${getI18n('mins_ago')}`;
      }
      dom.alertTimePill.innerHTML = `<i class="fa-regular fa-clock"></i> ${timeText}`;
    }
  }

  function renderDetailStrip(data) {
    const alert = data.active_alert || null;
    const sectorInfo = data.sector_info || {};

    if (dom.detailLocation) {
      dom.detailLocation.textContent = sectorInfo.name || data.selected_sector || '—';
    }

    if (dom.detailDistance) {
      if (data.distance_display) {
        dom.detailDistance.textContent = currentLang === 'kn' && data.distance_display_kn 
          ? data.distance_display_kn 
          : data.distance_display;
      } else if (alert && alert.distance_km !== undefined && alert.distance_km !== null) {
        dom.detailDistance.textContent = `${alert.distance_km} km`;
      } else {
        dom.detailDistance.textContent = '—';
      }
    }

    if (dom.detailCount) {
      if (alert && alert.elephant_count !== undefined && alert.elephant_count !== null) {
        const count = alert.elephant_count;
        dom.detailCount.textContent = currentLang === 'kn' ? `${count} ಆನೆಗಳು ಪತ್ತೆ` : `${count} Elephant(s) Tracked`;
      } else if (data.herd_count !== undefined && data.herd_count !== null) {
        dom.detailCount.textContent = currentLang === 'kn' ? `${data.herd_count} ಆನೆಗಳು` : `${data.herd_count} Elephants`;
      } else {
        dom.detailCount.textContent = '—';
      }
    }

    if (dom.detailStatus) {
      const statusText = data.safety_status || data.level || '—';
      dom.detailStatus.textContent = currentLang === 'kn' && data.safety_status_kn ? data.safety_status_kn : statusText;

      if (data.level === 'DANGER') dom.detailStatus.style.color = 'var(--tier-danger)';
      else if (data.level === 'ALERT') dom.detailStatus.style.color = 'var(--tier-alert)';
      else if (data.level === 'WATCH') dom.detailStatus.style.color = 'var(--tier-watch)';
      else if (data.level === 'CLEAR') dom.detailStatus.style.color = 'var(--tier-clear)';
      else dom.detailStatus.style.color = '#94a3b8';
    }

    // Freshness & Field Source
    if (dom.freshnessDetail) {
      if (alert) {
        const source = alert.source || 'Field Sensor';
        const conf = alert.confidence || 'Recorded';
        const isStaff = alert.verified_by_staff;
        const verifyBadge = isStaff 
          ? `<span style="color: #10b981; font-weight:700;"><i class="fa-solid fa-circle-check"></i> ${getI18n('verified_by_staff')}</span>`
          : `<span style="color: #94a3b8;"><i class="fa-solid fa-circle-question"></i> ${getI18n('unverified')}</span>`;

        dom.freshnessDetail.innerHTML = `
          <div style="font-size: 0.88rem; color: #cbd5e1; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:0.5rem; margin-top:0.75rem; padding-top:0.75rem; border-top:1px solid rgba(255,255,255,0.08);">
            <span><strong>${getI18n('last_detection_label')}:</strong> ${alert.time_ago || 'Recent'} • ${escapeHtml(source)} • Conf: ${escapeHtml(String(conf))}</span>
            <span>${verifyBadge}</span>
          </div>
        `;
      } else {
        dom.freshnessDetail.innerHTML = `
          <div style="font-size: 0.84rem; color: #94a3b8; margin-top:0.75rem; padding-top:0.75rem; border-top:1px solid rgba(255,255,255,0.08);">
            <i class="fa-solid fa-satellite-dish"></i> Continuous monitoring active across Bannerghatta corridor nodes.
          </div>
        `;
      }
    }
  }

  function renderGuidance(data) {
    const alert = data.active_alert || null;
    const sectorInfo = data.sector_info || {};

    if (dom.guidanceMovement) {
      const movement = alert && alert.direction 
        ? alert.direction 
        : (data.movement_direction || (currentLang === 'kn' ? 'ಯಾವುದೇ ಚಲನೆ ದಾಖಲಾಗಿಲ್ಲ' : 'Corridor quiet'));
      dom.guidanceMovement.textContent = movement;
    }

    if (dom.guidanceShelter) {
      const shelter = currentLang === 'kn' 
        ? (sectorInfo.safe_shelter_kn || sectorInfo.safe_shelter || 'ಸರ್ಕಾರಿ ಕಾಂಕ್ರೀಟ್ ಶಾಲೆ')
        : (sectorInfo.safe_shelter || 'Government Primary School & Panchayat Hall');
      dom.guidanceShelter.textContent = shelter;
    }

    if (dom.guidanceRoute) {
      const route = currentLang === 'kn'
        ? (sectorInfo.safe_route_kn || sectorInfo.safe_route || 'ಮುಖ್ಯ ತಾರು ರಸ್ತೆ')
        : (sectorInfo.safe_route || 'Main Tarred Highway (Avoid forest dirt pathways)');
      dom.guidanceRoute.textContent = route;
    }
  }

  function renderImSafeButton(data) {
    if (!dom.imSafeBtn) return;

    // Show button only during active WATCH, ALERT, or DANGER
    if (data.level === 'WATCH' || data.level === 'ALERT' || data.level === 'DANGER') {
      dom.imSafeBtn.style.display = 'inline-flex';
      
      const ackKey = `ack_${data.level}_${data.selected_sector}`;
      const alreadyAcked = localStorage.getItem(ackKey);

      if (alreadyAcked) {
        dom.imSafeBtn.classList.add('confirmed');
        dom.imSafeBtn.disabled = true;
        dom.imSafeBtn.innerHTML = `<i class="fa-solid fa-check-double"></i> ${getI18n('im_safe_confirmed')}`;
      } else {
        dom.imSafeBtn.classList.remove('confirmed');
        dom.imSafeBtn.disabled = false;
        dom.imSafeBtn.innerHTML = `<i class="fa-solid fa-heart-pulse"></i> ${getI18n('im_safe_btn')}`;
      }
    } else {
      dom.imSafeBtn.style.display = 'none';
    }
  }

  // Handle "I'm Safe" click
  async function handleImSafeClick() {
    if (!dom.imSafeBtn || dom.imSafeBtn.disabled) return;

    try {
      dom.imSafeBtn.disabled = true;
      dom.imSafeBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';

      const res = await fetch('/api/villager/ack', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sector: state.selectedSector,
          tier: state.currentLevel,
          acknowledged: true
        })
      });

      const ackKey = `ack_${state.currentLevel}_${state.selectedSector}`;
      localStorage.setItem(ackKey, new Date().toISOString());

      dom.imSafeBtn.classList.add('confirmed');
      dom.imSafeBtn.innerHTML = `<i class="fa-solid fa-check-double"></i> ${getI18n('im_safe_confirmed')}`;
    } catch (e) {
      console.error('Ack failed', e);
      dom.imSafeBtn.disabled = false;
      dom.imSafeBtn.innerHTML = `<i class="fa-solid fa-heart-pulse"></i> ${getI18n('im_safe_btn')}`;
    }
  }

  // 2-Second Press-and-Hold SOS Button
  function setupSosButton() {
    if (!dom.sosBtn) return;

    const startHold = (e) => {
      if (e.type === 'touchstart') e.preventDefault();

      state.sosHolding = true;
      state.sosHoldProgress = 0;
      if (dom.sosProgress) dom.sosProgress.style.width = '0%';

      const holdStart = Date.now();
      const holdDuration = 2000;

      if (state.sosHoldTimer) clearInterval(state.sosHoldTimer);

      state.sosHoldTimer = setInterval(() => {
        if (!state.sosHolding) {
          clearInterval(state.sosHoldTimer);
          return;
        }

        const elapsed = Date.now() - holdStart;
        const pct = Math.min(100, (elapsed / holdDuration) * 100);
        state.sosHoldProgress = pct;

        if (dom.sosProgress) dom.sosProgress.style.width = pct + '%';

        if (elapsed >= holdDuration) {
          clearInterval(state.sosHoldTimer);
          state.sosHolding = false;
          if (dom.sosProgress) dom.sosProgress.style.width = '0%';
          triggerSosDispatch();
        }
      }, 50);
    };

    const cancelHold = () => {
      if (state.sosHolding) {
        state.sosHolding = false;
        if (state.sosHoldTimer) clearInterval(state.sosHoldTimer);
        if (dom.sosProgress) dom.sosProgress.style.width = '0%';
      }
    };

    dom.sosBtn.addEventListener('mousedown', startHold);
    dom.sosBtn.addEventListener('touchstart', startHold, { passive: false });

    dom.sosBtn.addEventListener('mouseup', cancelHold);
    dom.sosBtn.addEventListener('mouseleave', cancelHold);
    dom.sosBtn.addEventListener('touchend', cancelHold);
    dom.sosBtn.addEventListener('touchcancel', cancelHold);

    // Fallback: Click confirms via modal/alert if tapped lightly
    dom.sosBtn.addEventListener('click', (e) => {
      if (state.sosHoldProgress < 100) {
        const confirmSend = confirm(
          currentLang === 'kn'
            ? 'ಅರಣ್ಯ ಕ್ಷಿಪ್ರ ಕಾರ್ಯಪಡೆಗೆ (RRT 1926) ತಕ್ಷಣದ ತುರ್ತು SOS ಕಳುಹಿಸಬೇಕೇ?'
            : 'Send immediate emergency SOS alert to Forest Rapid Response Team (1926)?'
        );
        if (confirmSend) {
          triggerSosDispatch();
        }
      }
    });
  }

  async function triggerSosDispatch() {
    const timestamp = new Date().toLocaleTimeString();

    let coords = null;
    if ('geolocation' in navigator) {
      try {
        coords = await new Promise((resolve) => {
          navigator.geolocation.getCurrentPosition(
            (pos) => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
            () => resolve(null),
            { timeout: 3000, maximumAge: 60000 }
          );
        });
      } catch (err) {
        coords = null;
      }
    }

    const payload = {
      sector: state.selectedSector || 'Buthanahalli',
      timestamp: new Date().toISOString(),
      location: coords ? `${coords.lat.toFixed(4)}, ${coords.lon.toFixed(4)}` : 'Village fringe perimeter'
    };

    try {
      const res = await fetch('/api/villager/sos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error('SOS HTTP error: ' + res.status);
      const data = await res.json();

      showSosSuccess(data.dispatched_at || timestamp);
    } catch (err) {
      console.warn('Online SOS failed. Storing offline queue and launching telephone dialer 1926.', err);
      queueOfflineSos(payload);
      showSosOfflineFallback();
      window.location.href = 'tel:1926';
    }
  }

  function showSosSuccess(timeStr) {
    if (dom.sosStatusCard) {
      dom.sosStatusCard.style.display = 'block';
      if (dom.sosStatusTime) dom.sosStatusTime.textContent = timeStr;
      dom.sosStatusCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    alert(
      (currentLang === 'kn' ? 'ತುರ್ತು ಸಹಾಯ ವಿನಂತಿ ಕಳುಹಿಸಲಾಗಿದೆ: ' : 'Emergency Help request dispatched at ') + 
      timeStr + '\n' +
      (currentLang === 'kn' ? 'ಅರಣ್ಯ RRT ತಂಡಕ್ಕೆ ಎಚ್ಚರಿಕೆ ರವಾನೆಯಾಗಿದೆ. ಅಗತ್ಯವಿದ್ದರೆ 1926 ಗೆ ಕರೆ ಮಾಡಿ.' : 'Range Office notified. Call 1926 if immediate rescue needed.')
    );
  }

  function showSosOfflineFallback() {
    alert(
      currentLang === 'kn'
        ? 'ನೆಟ್‌ವರ್ಕ್ ಸಂಪರ್ಕವಿಲ್ಲ! ನಿಮ್ಮ ಫೋನ್ ಡಯಲರ್‌ನಲ್ಲಿ 1926 ತಕ್ಷಣ ತೆರೆಯಲಾಗುತ್ತಿದೆ.'
        : 'Device is offline! Opening phone dialer to 1926 immediately.'
    );
  }

  function queueOfflineSos(payload) {
    try {
      const queue = JSON.parse(localStorage.getItem('pending_sos_queue') || '[]');
      queue.push(payload);
      localStorage.setItem('pending_sos_queue', JSON.stringify(queue));
    } catch (e) {
      console.error('Failed to queue offline SOS', e);
    }
  }

  async function flushOfflineSosQueue() {
    try {
      const queue = JSON.parse(localStorage.getItem('pending_sos_queue') || '[]');
      if (queue.length === 0) return;

      while (queue.length > 0) {
        const item = queue.shift();
        await fetch('/api/villager/sos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(item)
        });
      }
      localStorage.removeItem('pending_sos_queue');
      console.log('Successfully flushed queued offline SOS requests.');
    } catch (e) {
      console.warn('Error flushing offline SOS queue', e);
    }
  }

  // Sighting Report Submission with Canvas Image Compression
  function setupSightingReport() {
    if (!dom.sightingForm) return;

    dom.sightingForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Rate limiting: 30s check
      const lastSubmitTime = localStorage.getItem('last_sighting_submit_ts');
      const now = Date.now();
      if (lastSubmitTime && now - parseInt(lastSubmitTime, 10) < 30000) {
        const remainSec = Math.ceil((30000 - (now - parseInt(lastSubmitTime, 10))) / 1000);
        alert(
          currentLang === 'kn'
            ? `ದಯವಿಟ್ಟು ${remainSec} ಸೆಕೆಂಡುಗಳ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ (ಸ್ಪ್ಯಾಮ್ ತಡೆಗಟ್ಟಲು).`
            : `Please wait ${remainSec} seconds before submitting another report.`
        );
        return;
      }

      const sector = dom.sightingSector ? dom.sightingSector.value : state.selectedSector;
      const count = dom.sightingCount ? dom.sightingCount.value : '1';
      const timeSeen = dom.sightingTime ? dom.sightingTime.value : 'Just now';
      const notes = dom.sightingNotes ? dom.sightingNotes.value : '';

      let photoDataUrl = '';
      if (dom.sightingPhoto && dom.sightingPhoto.files && dom.sightingPhoto.files[0]) {
        try {
          photoDataUrl = await compressImageFile(dom.sightingPhoto.files[0], 800, 0.7);
        } catch (imgErr) {
          console.warn('Image compression warning, proceeding without photo', imgErr);
        }
      }

      const payload = {
        sector,
        elephant_count: count,
        time_seen: timeSeen,
        notes,
        photo_attached: !!photoDataUrl
      };

      const submitBtn = dom.sightingForm.querySelector('.btn-submit-report');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Submitting...';
      }

      try {
        const res = await fetch('/api/villager/sightings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (!res.ok) throw new Error('Report submission failed: ' + res.status);
        const data = await res.json();

        localStorage.setItem('last_sighting_submit_ts', now.toString());

        if (dom.sightingStatusMsg) {
          dom.sightingStatusMsg.style.display = 'block';
          dom.sightingStatusMsg.textContent = getI18n('report_success');
          setTimeout(() => {
            dom.sightingStatusMsg.style.display = 'none';
          }, 6000);
        }

        dom.sightingForm.reset();
        loadRecentSightings();
      } catch (err) {
        console.error('Error reporting sighting', err);
        alert(currentLang === 'kn' ? 'ವರದಿ ಸಲ್ಲಿಸಲು ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು 1926 ಗೆ ಕರೆ ಮಾಡಿ.' : 'Failed to submit report. Please call 1926 directly.');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = `<i class="fa-solid fa-paper-plane"></i> ${getI18n('report_submit_btn')}`;
        }
      }
    });
  }

  // Compress image on canvas for slow 2G/3G networks
  function compressImageFile(file, maxDimension, quality) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          let w = img.width;
          let h = img.height;

          if (w > maxDimension || h > maxDimension) {
            if (w > h) {
              h = Math.round((h * maxDimension) / w);
              w = maxDimension;
            } else {
              w = Math.round((w * maxDimension) / h);
              h = maxDimension;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);

          const compressed = canvas.toDataURL('image/jpeg', quality);
          resolve(compressed);
        };
        img.onerror = reject;
        img.src = e.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // Load Recent Sightings List (Empty state if 0)
  async function loadRecentSightings() {
    if (!dom.sightingRecentList) return;
    try {
      const res = await fetch('/api/villager/sightings');
      if (!res.ok) return;
      const list = await res.json();

      if (!list || list.length === 0) {
        dom.sightingRecentList.innerHTML = `<p style="color:#94a3b8; font-size:0.88rem; padding: 0.5rem 0;">No citizen reports submitted yet.</p>`;
        return;
      }

      let html = '';
      list.slice(0, 5).forEach(item => {
        const isVerified = item.status === 'Verified';
        const isPending = item.status === 'Pending verification';
        const statusColor = isVerified ? '#10b981' : isPending ? '#eab308' : '#ef4444';

        const verifyAction = (isPending && window.IS_REPRESENTATIVE)
          ? `<button onclick="window.verifyCitizenReport('${escapeHtml(item.id)}')" style="background:#10b981; color:#000; border:none; border-radius:4px; padding:0.2rem 0.5rem; font-size:0.75rem; font-weight:700; cursor:pointer; margin-left:0.4rem;"><i class="fa-solid fa-check"></i> Verify</button>`
          : '';

        html += `
          <div style="background: rgba(0,0,0,0.25); border: 1px solid rgba(255,255,255,0.08); border-radius: 8px; padding: 0.75rem; margin-bottom: 0.5rem; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
            <div>
              <div style="font-weight:700; font-size:0.9rem; color:#f8fafc;">
                ${escapeHtml(item.sector_name || item.sector || 'Fringe')} • ${item.elephant_count || 1} Elephant(s)
              </div>
              <div style="font-size:0.78rem; color:#94a3b8;">
                ${escapeHtml(item.time_seen || 'Recently')} ${item.note ? '— ' + escapeHtml(item.note) : ''}
              </div>
            </div>
            <div style="display:flex; align-items:center;">
              <span style="font-size:0.75rem; font-weight:700; color:${statusColor}; background:rgba(0,0,0,0.3); padding:0.25rem 0.6rem; border-radius:12px; border:1px solid ${statusColor};">
                ${escapeHtml(item.status || 'Pending')}
              </span>
              ${verifyAction}
            </div>
          </div>
        `;
      });
      dom.sightingRecentList.innerHTML = html;
    } catch (e) {
      console.warn('Could not load sightings', e);
    }
  }

  window.verifyCitizenReport = async function(sightingId) {
    if (!confirm('Confirm this elephant sighting as verified by field staff?')) return;
    try {
      const res = await fetch(`/api/villager/sightings/${encodeURIComponent(sightingId)}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ verified: true })
      });
      if (!res.ok) throw new Error('Verification request failed');
      loadRecentSightings();
      loadPortalStatus();
    } catch (e) {
      alert('Error verifying sighting: ' + e.message);
    }
  };

  // 30-Day Alert History (Empty state if 0)
  async function loadAlertHistory(levelFilter = 'ALL') {
    if (!dom.historyFeed) return;

    try {
      const url = levelFilter && levelFilter !== 'ALL'
        ? `/api/villager/history?level=${encodeURIComponent(levelFilter)}`
        : '/api/villager/history';

      const res = await fetch(url);
      if (!res.ok) throw new Error('History fetch error: ' + res.status);
      const data = await res.json();
      const events = data.events || [];

      if (events.length === 0) {
        dom.historyFeed.innerHTML = `
          <div style="text-align: center; padding: 2.5rem 1rem; color: #94a3b8;">
            <i class="fa-solid fa-shield-halved" style="font-size: 2rem; margin-bottom: 0.6rem; color: #10b981;"></i>
            <p style="font-size: 1rem; font-weight: 600;">${getI18n('history_empty')}</p>
          </div>
        `;
        return;
      }

      let html = '';
      events.forEach(evt => {
        const lvl = (evt.level || 'CLEAR').toLowerCase();
        let badgeColor = '#10b981';
        let badgeClass = 'clear';

        if (lvl === 'danger') { badgeColor = '#ef4444'; badgeClass = 'danger'; }
        else if (lvl === 'alert') { badgeColor = '#f97316'; badgeClass = 'alert'; }
        else if (lvl === 'watch') { badgeColor = '#eab308'; badgeClass = 'watch'; }

        const dateStr = evt.timestamp ? new Date(evt.timestamp).toLocaleString() : 'Past 30 days';
        const verifyText = evt.status === 'Verified' 
          ? `<span style="color:#10b981;"><i class="fa-solid fa-check"></i> Verified</span>`
          : `<span style="color:#94a3b8;"><i class="fa-solid fa-clock"></i> ${escapeHtml(evt.status || 'Logged')}</span>`;

        html += `
          <div class="alert-feed-item ${badgeClass}">
            <div style="flex: 1 1 240px;">
              <div style="display:flex; align-items:center; gap:0.5rem; margin-bottom:0.25rem;">
                <span style="font-weight:800; font-size:0.75rem; color:${badgeColor}; border:1px solid ${badgeColor}; padding:0.15rem 0.5rem; border-radius:4px; text-transform:uppercase;">
                  ${escapeHtml(evt.level || 'CLEAR')}
                </span>
                <span style="font-weight:700; color:#fff; font-size:0.95rem;">
                  ${escapeHtml(evt.title || 'Corridor Advisory')}
                </span>
              </div>
              <div style="font-size:0.85rem; color: #cbd5e1; margin-bottom: 0.35rem;">
                ${escapeHtml(evt.message || '')}
              </div>
              <div style="font-size:0.78rem; color:#94a3b8; display:flex; gap:0.75rem; flex-wrap:wrap;">
                <span><i class="fa-solid fa-location-dot"></i> ${escapeHtml(evt.sector || 'Bannerghatta')}</span>
                <span>•</span>
                <span><i class="fa-regular fa-clock"></i> ${dateStr}</span>
                <span>•</span>
                <span><i class="fa-solid fa-satellite-dish"></i> ${escapeHtml(evt.source || 'Sensors')}</span>
                <span>•</span>
                <span><i class="fa-solid fa-stopwatch"></i> ${escapeHtml(evt.duration || 'Resolved')}</span>
              </div>
            </div>
            <div>
              ${verifyText}
            </div>
          </div>
        `;
      });

      dom.historyFeed.innerHTML = html;
    } catch (e) {
      console.error('History load error', e);
      dom.historyFeed.innerHTML = `
        <div style="text-align:center; padding:2rem; color:#ef4444;">
          <p>Failed to load alert history.</p>
        </div>
      `;
    }
  }

  function setupHistoryFilters() {
    if (!dom.historyFilters) return;
    dom.historyFilters.forEach(chip => {
      chip.addEventListener('click', () => {
        dom.historyFilters.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        const filter = chip.getAttribute('data-level');
        state.historyFilter = filter;
        loadAlertHistory(filter);
      });
    });
  }

  // Settlement Representative Tools
  function setupRepresentativeTools() {
    if (!dom.repSection) return;

    // Tabs
    const tabBtns = dom.repSection.querySelectorAll('.rep-tab-btn');
    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const tab = btn.getAttribute('data-tab');
        state.repTab = tab;

        document.querySelectorAll('.rep-tab-content').forEach(pane => {
          pane.style.display = pane.id === `rep-pane-${tab}` ? 'block' : 'none';
        });

        if (tab === 'audit') {
          loadHouseholdAcks();
        }
      });
    });

    // Template chips
    const tplChips = dom.repSection.querySelectorAll('.rep-tpl-chip');
    tplChips.forEach(chip => {
      chip.addEventListener('click', () => {
        const text = chip.getAttribute('data-tpl');
        if (dom.repBroadcastMsg) {
          dom.repBroadcastMsg.value = text;
        }
      });
    });

    // Send Broadcast
    if (dom.repBroadcastBtn) {
      dom.repBroadcastBtn.addEventListener('click', async () => {
        const msg = dom.repBroadcastMsg ? dom.repBroadcastMsg.value.trim() : '';
        if (!msg) {
          alert(currentLang === 'kn' ? 'ದಯವಿಟ್ಟು ಪ್ರಸಾರ ಸಂದೇಶವನ್ನು ನಮೂದಿಸಿ' : 'Please enter a broadcast message');
          return;
        }

        try {
          dom.repBroadcastBtn.disabled = true;
          dom.repBroadcastBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Broadcasting...';

          const res = await fetch('/api/villager/broadcast', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              sector: state.selectedSector,
              message: msg
            })
          });

          if (!res.ok) throw new Error('Broadcast failed: ' + res.status);
          alert(currentLang === 'kn' ? 'ಗ್ರಾಮ ಪ್ರಸಾರವನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಕಳುಹಿಸಲಾಗಿದೆ!' : 'Broadcast successfully sent to village households!');
          if (dom.repBroadcastMsg) dom.repBroadcastMsg.value = '';
          loadPortalStatus();
        } catch (e) {
          alert('Error sending broadcast: ' + e.message);
        } finally {
          dom.repBroadcastBtn.disabled = false;
          dom.repBroadcastBtn.innerHTML = `<i class="fa-solid fa-bullhorn"></i> ${getI18n('rep_broadcast_btn')}`;
        }
      });
    }

    // Post Alert Operational Note
    if (dom.repNoteBtn) {
      dom.repNoteBtn.addEventListener('click', async () => {
        const note = dom.repNoteInput ? dom.repNoteInput.value.trim() : '';
        if (!note) {
          alert(currentLang === 'kn' ? 'ದಯವಿಟ್ಟು ಟಿಪ್ಪಣಿಯನ್ನು ನಮೂದಿಸಿ' : 'Please enter a note');
          return;
        }

        try {
          dom.repNoteBtn.disabled = true;
          dom.repNoteBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';

          const res = await fetch('/api/villager/note', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              sector: state.selectedSector,
              note: note
            })
          });

          if (!res.ok) throw new Error('Note failed: ' + res.status);
          alert(currentLang === 'kn' ? 'ಕಾರ್ಯಾಚರಣೆಯ ಟಿಪ್ಪಣಿ ಸೇರಿಸಲಾಗಿದೆ!' : 'Operational note added to alert!');
          if (dom.repNoteInput) dom.repNoteInput.value = '';
          loadPortalStatus();
        } catch (e) {
          alert('Error saving note: ' + e.message);
        } finally {
          dom.repNoteBtn.disabled = false;
          dom.repNoteBtn.innerHTML = `<i class="fa-solid fa-pen-to-square"></i> ${getI18n('rep_note_btn')}`;
        }
      });
    }
  }

  async function loadHouseholdAcks() {
    if (!dom.repAcksContainer) return;

    try {
      dom.repAcksContainer.innerHTML = '<p style="color:#94a3b8;"><i class="fa-solid fa-spinner fa-spin"></i> Loading household audit...</p>';
      const res = await fetch(`/api/villager/representative/acks?sector=${encodeURIComponent(state.selectedSector)}`);
      if (!res.ok) throw new Error('Acks fetch failed: ' + res.status);
      const data = await res.json();

      if (dom.repAckCount) dom.repAckCount.textContent = data.acknowledged_count || 0;
      if (dom.repPendingCount) dom.repPendingCount.textContent = data.pending_count || 0;

      const households = data.households || [];
      if (households.length === 0) {
        dom.repAcksContainer.innerHTML = '<p style="color:#94a3b8; padding: 0.5rem 0;">No registered households found for this sector.</p>';
        return;
      }

      let html = '<div style="display:flex; flex-direction:column; gap:0.5rem;">';
      households.forEach(h => {
        const isAck = h.status === 'SAFE' || h.status === 'Safe';
        const statusBadge = isAck 
          ? `<span style="color:#10b981; font-weight:700; font-size:0.8rem;"><i class="fa-solid fa-check"></i> Acknowledged (${escapeHtml(h.time || 'Logged')})</span>`
          : `<span style="color:#f97316; font-weight:700; font-size:0.8rem;"><i class="fa-solid fa-phone"></i> Pending Call / Check</span>`;

        html += `
          <div style="background:rgba(0,0,0,0.25); border:1px solid rgba(255,255,255,0.08); border-radius:8px; padding:0.6rem 0.85rem; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
            <div>
              <strong>${escapeHtml(h.name)}</strong> (${escapeHtml(h.phone || 'No phone')})
            </div>
            <div>
              ${statusBadge}
            </div>
          </div>
        `;
      });
      html += '</div>';
      dom.repAcksContainer.innerHTML = html;
    } catch (e) {
      console.error('Error loading acks', e);
      dom.repAcksContainer.innerHTML = '<p style="color:#ef4444;">Failed to load acknowledgements.</p>';
    }
  }

  // Lightweight Sector Proximity SVG Map
  function renderProximityMap(data) {
    if (!dom.mapSvgWrap) return;

    const level = state.currentLevel;
    const isStale = state.isStale;
    const sectorName = escapeHtml(data.selected_sector || state.selectedSector || 'Fringe');
    const alert = data.active_alert || null;

    if (level === 'NO_DATA') {
      dom.mapSvgWrap.innerHTML = `
        <svg viewBox="0 0 400 240" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" style="background:#090e17;">
          <path d="M 0,0 L 400,0 L 400,90 Q 200,120 0,90 Z" fill="#064e3b" opacity="0.3" />
          <text x="15" y="25" fill="#34d399" font-size="11" font-weight="700">BANNERGHATTA NATIONAL PARK RESERVE</text>
          <path d="M 10,140 Q 200,170 390,140" fill="none" stroke="#64748b" stroke-width="1.5" stroke-dasharray="6,4" />
          <text x="15" y="155" fill="#64748b" font-size="11">Settlement Perimeter Boundary</text>
          <rect x="0" y="160" width="400" height="80" fill="#0f172a" opacity="0.8" />
          <circle cx="120" cy="195" r="5" fill="#38bdf8" />
          <text x="135" y="199" fill="#f8fafc" font-size="12" font-weight="700">${sectorName} Village Center</text>
          <rect x="110" y="75" width="180" height="32" rx="6" fill="rgba(15,23,42,0.85)" stroke="#64748b" stroke-width="1" />
          <text x="200" y="95" text-anchor="middle" fill="#cbd5e1" font-size="11">Corridor Quiet • Telemetry Active</text>
        </svg>
      `;
      return;
    }

    let corridorColor = '#10b981';
    let corridorPulse = false;
    let radius = '40';

    if (isStale) {
      corridorColor = '#94a3b8';
      radius = '50';
    } else if (level === 'DANGER') {
      corridorColor = '#ef4444';
      corridorPulse = true;
      radius = '75';
    } else if (level === 'ALERT') {
      corridorColor = '#f97316';
      radius = '60';
    } else if (level === 'WATCH') {
      corridorColor = '#eab308';
      radius = '48';
    }

    const dir = escapeHtml((alert && alert.direction) || data.movement_direction || 'Corridor transit path');

    const svgHtml = `
      <svg viewBox="0 0 400 240" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" style="background:#090e17;">
        <defs>
          <radialGradient id="elephantProximityGlow" cx="65%" cy="45%" r="60%">
            <stop offset="0%" stop-color="${corridorColor}" stop-opacity="0.45" />
            <stop offset="60%" stop-color="${corridorColor}" stop-opacity="0.15" />
            <stop offset="100%" stop-color="${corridorColor}" stop-opacity="0" />
          </radialGradient>
        </defs>

        <path d="M 0,0 L 400,0 L 400,90 Q 200,120 0,90 Z" fill="#064e3b" opacity="0.4" />
        <text x="15" y="25" fill="#34d399" font-size="11" font-weight="700">BANNERGHATTA NATIONAL PARK RESERVE</text>

        <path d="M 10,140 Q 200,170 390,140" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="6,4" />
        <text x="15" y="155" fill="#38bdf8" font-size="11" font-weight="600">Settlement Perimeter Boundary</text>

        <rect x="0" y="160" width="400" height="80" fill="#0f172a" opacity="0.8" />
        <circle cx="120" cy="195" r="14" fill="#38bdf8" opacity="0.3" />
        <circle cx="120" cy="195" r="5" fill="#38bdf8" />
        <text x="145" y="200" fill="#f8fafc" font-size="12" font-weight="700">${sectorName} Village Center</text>

        <circle cx="260" cy="100" r="${radius}" fill="url(#elephantProximityGlow)" stroke="${corridorColor}" stroke-width="${corridorPulse ? '2' : '1'}" stroke-opacity="0.8">
          ${corridorPulse ? '<animate attributeName="r" values="70;85;70" dur="2s" repeatCount="indefinite" />' : ''}
        </circle>

        <circle cx="260" cy="100" r="18" fill="rgba(0,0,0,0.6)" stroke="${corridorColor}" stroke-width="1.5" />
        <text x="260" y="105" text-anchor="middle" fill="${corridorColor}" font-size="14" font-weight="900">🐘</text>
        <text x="260" y="130" text-anchor="middle" fill="#f8fafc" font-size="10" font-weight="600">Approx Corridor Zone</text>

        <path d="M 230,100 L 175,130" fill="none" stroke="${corridorColor}" stroke-width="2.5" />
        <polygon points="170,132 185,123 182,137" fill="${corridorColor}" />

        <rect x="10" y="60" width="190" height="30" rx="4" fill="rgba(0,0,0,0.6)" />
        <text x="16" y="78" fill="#cbd5e1" font-size="10">Direction: ${dir}</text>
      </svg>
    `;

    dom.mapSvgWrap.innerHTML = svgHtml;
  }

  // Setup Sector Dropdown Switcher
  function setupSectorSelector() {
    if (!dom.sectorSelect) return;
    dom.sectorSelect.value = state.selectedSector;

    dom.sectorSelect.addEventListener('change', (e) => {
      state.selectedSector = e.target.value;
      if (dom.sightingSector) dom.sightingSector.value = state.selectedSector;
      loadPortalStatus();
      if (state.repTab === 'audit') loadHouseholdAcks();
    });
  }

  // Collapsible Protocols
  function setupCollapsibleCards() {
    const titles = document.querySelectorAll('.safety-card-title');
    titles.forEach(t => {
      t.addEventListener('click', () => {
        const parent = t.closest('.safety-card');
        if (parent) {
          parent.classList.toggle('collapsed');
          const chevron = t.querySelector('.collapse-icon');
          if (chevron) {
            chevron.classList.toggle('fa-chevron-down');
            chevron.classList.toggle('fa-chevron-up');
          }
        }
      });
    });
  }

  // PWA Service Worker Registration & Offline Handlers
  function setupOfflineAndPwa() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/static/sw.js')
        .then((reg) => {
          console.log('PWA Service Worker registered successfully', reg.scope);
        })
        .catch((err) => {
          console.warn('PWA Service Worker registration skipped', err);
        });
    }

    window.addEventListener('online', () => {
      state.isOffline = false;
      if (dom.offlineBar) dom.offlineBar.style.display = 'none';
      flushOfflineSosQueue();
      loadPortalStatus();
    });

    window.addEventListener('offline', () => {
      state.isOffline = true;
      if (dom.offlineBar) dom.offlineBar.style.display = 'flex';
    });
  }

  // Language Change Listener Hook
  window.onLanguageChanged = function (newLang) {
    updateSoundBtnState();
    loadPortalStatus();
    loadAlertHistory(state.historyFilter);
    loadRecentSightings();
  };

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Initialization
  document.addEventListener('DOMContentLoaded', () => {
    initDomElements();
    setupSectorSelector();
    setupSosButton();
    setupSightingReport();
    setupHistoryFilters();
    setupRepresentativeTools();
    setupCollapsibleCards();
    setupOfflineAndPwa();

    if (dom.soundToggleBtn) {
      dom.soundToggleBtn.addEventListener('click', toggleSoundAlert);
      updateSoundBtnState();
    }

    if (dom.readAloudBtn) {
      dom.readAloudBtn.addEventListener('click', handleReadAloud);
    }

    if (dom.langToggleBtn) {
      dom.langToggleBtn.addEventListener('click', toggleLanguage);
    }

    if (dom.imSafeBtn) {
      dom.imSafeBtn.addEventListener('click', handleImSafeClick);
    }

    // Initial load
    loadPortalStatus();
    loadAlertHistory('ALL');
    loadRecentSightings();
  });

})();
