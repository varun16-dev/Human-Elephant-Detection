/**
 * Villager Community Safety Portal - Bilingual Translation Dictionary
 * Natural Kannada (ಕನ್ನಡ) & English
 * Department of AI & ML, Sri Sairam College of Engineering
 * In collaboration with Karnataka Forest Department
 */

const VILLAGER_I18N = {
  en: {
    portal_title: "Villager Community Safety Portal",
    safezone_badge: "Community SafeZone",
    logout_btn: "Sign Out",
    read_aloud: "Read Aloud",
    audio_alert_toggle: "Sound Alert",
    audio_on: "Sound: ON",
    audio_off: "Sound: OFF",
    offline_badge: "Offline: showing last known cached data",
    stale_banner_warning: "DATA MAY BE OUTDATED. Stay cautious. Call 1926 if you see elephants.",

    // 4-Tier Levels
    tier_clear_title: "ALL CLEAR • ZONE SAFE",
    tier_clear_subtitle: "No active elephant movement detected within 5 km buffer zone.",
    tier_clear_instruction: "Normal activity. Stay aware.",

    tier_watch_title: "WATCH ADVISORY • ELEPHANT WITHIN 3 KM",
    tier_watch_subtitle: "Elephant herd spotted in buffer forest. Exercise vigilance.",
    tier_watch_instruction: "Avoid fields at dusk and night. Keep livestock close.",

    tier_alert_title: "ACTIVE ALERT • ELEPHANT WITHIN 1.5 KM",
    tier_alert_subtitle: "Elephant herd approaching village perimeter corridor.",
    tier_alert_instruction: "Stay indoors. Turn on lights. Bring livestock in.",

    tier_danger_title: "CRITICAL DANGER • AT VILLAGE FRINGE",
    tier_danger_subtitle: "Elephants detected at or inside village boundary!",
    tier_danger_instruction: "Go inside a concrete building NOW. Call 1926.",

    tier_stale_title: "DATA MAY BE OUTDATED • STAY CAUTIOUS",
    tier_stale_subtitle: "Telemetry quiet for >30 minutes. Do not assume fields are clear.",
    tier_stale_instruction: "Data may be outdated. Stay cautious. Call 1926 if you see elephants.",

    tier_nodata_title: "NO DETECTION DATA • AWAITING FIELD SIGNAL",
    tier_nodata_subtitle: "No active sensor or camera detections recorded in system buffer.",
    tier_nodata_instruction: "No detection data received yet. Sensor network active. Stay alert and report sightings.",
    loading_status: "Connecting to early warning sensors...",
    error_live_data: "Unable to load live data. Retry. Call 1926 if you see elephants.",

    // Detail Strip
    sector_label: "Village Sector",
    distance_label: "Distance to Elephant",
    count_label: "Herd Count",
    status_label: "Safety Status",
    last_updated: "Last updated",
    just_now: "Just now",
    mins_ago: "min ago",
    safe_shelter_label: "Nearest Reinforced Shelter",
    safe_route_label: "Designated Safe Evacuation Route",

    // Freshness & Source
    last_detection_label: "Last Field Signal",
    verified_by_staff: "Verified by Forest Staff",
    unverified: "Unverified Field Sighting",
    movement_label: "Approx. Movement Direction",

    // SOS Action
    sos_button: "EMERGENCY SOS",
    sos_hold_instruction: "Press & hold 2 seconds for immediate Forest RRT dispatch",
    sos_holding: "HOLD TO DISPATCH SOS...",
    sos_sent_title: "SOS DISPATCHED TO FOREST RRT",
    sos_sent_msg: "Emergency alert sent to Bannerghatta Range Forest Office and Patrol.",
    sos_call_btn: "Call 1926 Now",
    sos_offline_note: "Device is offline. Opening phone dialer to 1926 immediately.",

    // I'm Safe Action
    im_safe_btn: "I'm Safe / I Received This",
    im_safe_confirmed: "Acknowledged • Safe Status Logged",
    im_safe_prompt: "Confirm your household received this warning",

    // Sighting Report
    report_section_title: "Report an Elephant Sighting",
    report_section_desc: "Help your community and Forest Watchers by reporting fresh tracks or sightings.",
    report_sector_prompt: "Select Sector Location",
    report_count_prompt: "Number of Elephants",
    report_count_1: "1 (Lone Elephant)",
    report_count_2_5: "2 - 5 (Small Herd)",
    report_count_6_plus: "6+ (Large Herd)",
    report_count_unsure: "Unsure / Heard Sounds",
    report_time_prompt: "When did you see them?",
    report_time_now: "Just now (within 10 mins)",
    report_time_30m: "About 30 minutes ago",
    report_time_1h: "Over an hour ago",
    report_photo_prompt: "Optional Photo / Evidence",
    report_note_prompt: "Notes (e.g. Near lake, headed towards mango grove)",
    report_submit_btn: "Submit Sighting Report",
    report_success: "Sighting report submitted. Under Forest Staff review.",

    // Representative Tools
    rep_tools_title: "Settlement Representative Tools (Suresh Gowda)",
    rep_broadcast_tab: "Send Community Broadcast",
    rep_audit_tab: "Household Safety Audit",
    rep_note_tab: "Add Alert Operational Note",
    rep_template_pick: "Quick Template:",
    rep_tpl_1: "Elephant near school road",
    rep_tpl_2: "Stay indoors tonight",
    rep_tpl_3: "All clear",
    rep_broadcast_btn: "Send Village Broadcast",
    rep_note_btn: "Post Note to Alert",
    rep_acks_title: "Household Acknowledgements",
    rep_ack_count_label: "Acknowledged Households",
    rep_pending_count_label: "Pending Confirmation",

    // Protocols
    protocols_title: "Community Safety Protocols",
    protocols_subtitle: "Approved by Karnataka Forest Department (Bannerghatta Division)",
    dos_title: "What YOU MUST DO",
    donts_title: "What YOU MUST NEVER DO",
    do_1_title: "Remain Indoors",
    do_1_desc: "When an alert is active, stay inside sturdy concrete or brick buildings.",
    do_2_title: "Keep Bright Lights On",
    do_2_desc: "Turn on exterior compound and solar lamps to deter elephants from crossing fences.",
    do_3_title: "Protect Livestock",
    do_3_desc: "Bring cattle, sheep and domestic animals into covered, locked pens before dusk.",
    do_4_title: "Alert Neighbors",
    do_4_desc: "Inform nearby farm houses via phone or village public address speaker.",

    dont_1_title: "Do NOT Confront Elephants",
    dont_1_desc: "Never approach herds, shout, or use flash photography; flash triggers aggression.",
    dont_2_title: "Do NOT Use Firecrackers or Stones",
    dont_2_desc: "Throwing stones or crackers causes panic charges into settlement houses.",
    dont_3_title: "Do NOT Block Corridor Paths",
    dont_3_desc: "Never park tractors, bullock carts, or vehicles across traditional animal pathways.",
    dont_4_title: "Do NOT Venture Out at Night",
    dont_4_desc: "Never walk into crop fields alone between 7:00 PM and 6:00 AM during alert status.",

    // Emergency Contacts
    contacts_title: "Emergency Rapid Response Contacts",
    contacts_subtitle: "Direct telephone lines to active field patrol and emergency desks.",

    // History
    history_title: "Recent Alert History (Last 30 Days)",
    history_subtitle: "Verified early warnings and corridor intrusion events in your range.",
    history_filter_all: "All Levels",
    history_empty: "No alerts in the last 30 days.",

    // Simulation Bar
    dev_sim_title: "Dev / Demo Simulation Switch:",
    dev_sim_realtime: "Real-time Telemetry",

    // Map
    map_title: "Sector Corridor Proximity Visualizer",
    map_list_fallback: "Switch to Low-Data List View",
    map_visual_view: "Switch to Visual Map"
  },

  kn: {
    portal_title: "ಗ್ರಾಮಸ್ಥರ ಸಮುದಾಯ ಸುರಕ್ಷತಾ ಪೋರ್ಟಲ್",
    safezone_badge: "ಸಮುದಾಯ ಸುರಕ್ಷಿತ ವಲಯ",
    logout_btn: "ನಿರ್ಗಮಿಸಿ (Sign Out)",
    read_aloud: "ಧ್ವನಿಯಲ್ಲಿ ಆಲಿಸಿ",
    audio_alert_toggle: "ಧ್ವನಿ ಎಚ್ಚರಿಕೆ",
    audio_on: "ಧ್ವನಿ: ಚಾಲ್ತಿಯಲ್ಲಿದೆ",
    audio_off: "ಧ್ವನಿ: ಆಫ್",
    offline_badge: "ಆಫ್‌ಲೈನ್: ಸಂಗ್ರಹಿಸಲಾದ ಹಳೆಯ ಮಾಹಿತಿಯನ್ನು ತೋರಿಸಲಾಗುತ್ತಿದೆ",
    stale_banner_warning: "ಮಾಹಿತಿ ಹಳೆಯದಾಗಿರಬಹುದು. ಜಾಗರೂಕರಾಗಿರಿ. ಆನೆ ಕಂಡುಬಂದರೆ ೧೯೨೬ ಗೆ ಕರೆ ಮಾಡಿ.",

    // 4-Tier Levels
    tier_clear_title: "ವಲಯ ಸಂಪೂರ್ಣ ಸುರಕ್ಷಿತ • ಯಾವುದೇ ಆನೆ ಕಂಡುಬಂದಿಲ್ಲ",
    tier_clear_subtitle: "೫ ಕಿ.ಮೀ ಗಡಿ ವ್ಯಾಪ್ತಿಯಲ್ಲಿ ಯಾವುದೇ ಸಕ್ರಿಯ ಆನೆಗಳ ಚಲನವಲನವಿಲ್ಲ.",
    tier_clear_instruction: "ಸಾಮಾನ್ಯ ಚಟುವಟಿಕೆ ಮುಂದುವರಿಸಬಹುದು. ಎಚ್ಚರಿಕೆಯಿಂದಿರಿ.",

    tier_watch_title: "ನಿಗಾ ವಹಿಸಿ • ಆನೆ ೩ ಕಿ.ಮೀ ವ್ಯಾಪ್ತಿಯಲ್ಲಿದೆ",
    tier_watch_subtitle: "ಬಫರ್ ಅರಣ್ಯದಲ್ಲಿ ಆನೆ ಹಿಂಡು ಕಂಡುಬಂದಿದೆ. ಎಚ್ಚರ ವಹಿಸಿ.",
    tier_watch_instruction: "ಮುಸ್ಸಂಜೆ ಹಾಗೂ ರಾತ್ರಿ ಹೊಲಗಳಿಗೆ ಹೋಗಬೇಡಿ. ಜಾನುವಾರುಗಳನ್ನು ಸುರಕ್ಷಿತವಾಗಿರಿಸಿ.",

    tier_alert_title: "ಹೆಚ್ಚಿನ ಎಚ್ಚರಿಕೆ • ಆನೆ ೧.೫ ಕಿ.ಮೀ ಸಮೀಪದಲ್ಲಿದೆ",
    tier_alert_subtitle: "ಆನೆ ಹಿಂಡು ಗ್ರಾಮದ ಗಡಿ ಕಾರಿಡಾರ್ ಕಡೆಗೆ ಬರುತ್ತಿದೆ.",
    tier_alert_instruction: "ಮನೆಯೊಳಗೆ ಇರಿ. ದೀಪಗಳನ್ನು ಬೆಳಗಿಸಿ. ಜಾನುವಾರುಗಳನ್ನು ಒಳಗೆ ತನ್ನಿ.",

    tier_danger_title: "ತೀವ್ರ ಅಪಾಯ • ಆನೆ ಗ್ರಾಮದ ಗಡಿಯಲ್ಲಿದೆ!",
    tier_danger_subtitle: "ಆನೆಗಳು ಗ್ರಾಮದ ಗಡಿಯೊಳಗೆ ಅಥವಾ ತೀರಾ ಸಮೀಪದಲ್ಲಿ ಪತ್ತೆಯಾಗಿವೆ!",
    tier_danger_instruction: "ತಕ್ಷಣ ಗಟ್ಟಿ ಕಾಂಕ್ರೀಟ್ ಕಟ್ಟಡದ ಒಳಗೆ ಹೋಗಿ! ೧೯೨೬ ಗೆ ಕರೆ ಮಾಡಿ.",

    tier_stale_title: "ಮಾಹಿತಿ ಹಳೆಯದಾಗಿರಬಹುದು • ಜಾಗರೂಕರಾಗಿರಿ",
    tier_stale_subtitle: "ಕಳೆದ ೩೦ ನಿಮಿಷಗಳಿಂದ ಸಂವೇದಕ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ. ಹೊಲಗಳು ಸುರಕ್ಷಿತವೆಂದು ಭಾವಿಸಬೇಡಿ.",
    tier_stale_instruction: "ಮಾಹಿತಿ ಹಳೆಯದಾಗಿದೆ. ಜಾಗರೂಕರಾಗಿರಿ. ಆನೆ ಕಂಡರೆ ೧೯೨೬ ಗೆ ಕರೆ ಮಾಡಿ.",

    tier_nodata_title: "ಯಾವುದೇ ಪತ್ತೆ ಮಾಹಿತಿ ಬಂದಿಲ್ಲ • ಸಿಗ್ನಲ್‌ಗಾಗಿ ನಿರೀಕ್ಷಿಸಲಾಗುತ್ತಿದೆ",
    tier_nodata_subtitle: "ಸಿಸ್ಟಮ್‌ನಲ್ಲಿ ಯಾವುದೇ ಸಕ್ರಿಯ ಸಂವೇದಕ ಅಥವಾ ಕ್ಯಾಮೆರಾ ಪತ್ತೆ ದಾಖಲಾಗಿಲ್ಲ.",
    tier_nodata_instruction: "ಇನ್ನೂ ಯಾವುದೇ ಪತ್ತೆ ಮಾಹಿತಿ ಬಂದಿಲ್ಲ. ಸಂವೇದಕ ಜಾಲ ಸಕ್ರಿಯವಾಗಿದೆ. ಎಚ್ಚರಿಕೆಯಿಂದಿರಿ.",
    loading_status: "ಎಚ್ಚರಿಕೆ ಸಂವೇದಕಗಳೊಂದಿಗೆ ಸಂಪರ್ಕಿಸಲಾಗುತ್ತಿದೆ...",
    error_live_data: "ಮಾಹಿತಿ ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಿಲ್ಲ. ಮರುಪ್ರಯತ್ನಿಸಿ. ಆನೆ ಕಂಡರೆ ೧೯೨೬ ಗೆ ಕರೆ ಮಾಡಿ.",

    // Detail Strip
    sector_label: "ಗ್ರಾಮ ವಲಯ",
    distance_label: "ಆನೆಗಿರುವ ಅಂತರ",
    count_label: "ಹಿಂಡಿನಲ್ಲಿರುವ ಆನೆಗಳು",
    status_label: "ಸುರಕ್ಷತಾ ಸ್ಥಿತಿ",
    last_updated: "ಕೊನೆಯ ನವೀಕರಣ",
    just_now: "ಈಗಷ್ಟೇ",
    mins_ago: "ನಿಮಿಷಗಳ ಹಿಂದೆ",
    safe_shelter_label: "ಹತ್ತಿರದ ಭದ್ರವಾದ ಕಟ್ಟಡ (ಆಶ್ರಯ ತಾಣ)",
    safe_route_label: "ಸುರಕ್ಷಿತ ಸ್ಥಳಾಂತರ ಮಾರ್ಗ",

    // Freshness & Source
    last_detection_label: "ಕೊನೆಯ ಸಿಗ್ನಲ್ ಮಾಹಿತಿ",
    verified_by_staff: "ಅರಣ್ಯ ಇಲಾಖೆಯಿಂದ ದೃಢಪಟ್ಟಿದೆ",
    unverified: "ಇನ್ನೂ ಪರಿಶೀಲಿಸದ ಗ್ರಾಮಸ್ಥರ ವರದಿ",
    movement_label: "ಚಲಿಸುವ ದಿಕ್ಕು (ಅಂದಾಜು)",

    // SOS Action
    sos_button: "ತುರ್ತು ಸಹಾಯ SOS",
    sos_hold_instruction: "ಅರಣ್ಯ ತ್ವರಿತ ಕಾರ್ಯಪಡೆ (RRT) ಕಳುಹಿಸಲು ೨ ಸೆಕೆಂಡುಗಳ ಕಾಲ ಒತ್ತಿ ಹಿಡಿಯಿರಿ",
    sos_holding: "SOS ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ, ಒತ್ತಿ ಹಿಡಿಯಿರಿ...",
    sos_sent_title: "ಅರಣ್ಯ ಇಲಾಖೆಗೆ ತುರ್ತು ಸಂದೇಶ ರವಾನೆಯಾಗಿದೆ",
    sos_sent_msg: "ಬನ್ನೇರುಘಟ್ಟ ವಲಯ ಅರಣ್ಯ ಕಚೇರಿ ಮತ್ತು ಗಸ್ತು ತಂಡಕ್ಕೆ ನಿಮ್ಮ ಸ್ಥಳ ರವಾನೆಯಾಗಿದೆ.",
    sos_call_btn: "ಈಗಲೇ ೧೯೨೬ ಗೆ ಕರೆ ಮಾಡಿ",
    sos_offline_note: "ಫೋನ್ ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿದೆ. ನೇರವಾಗಿ ೧೯೨೬ ಡಯಲರ್ ತೆರೆಯಲಾಗುತ್ತಿದೆ.",

    // I'm Safe Action
    im_safe_btn: "ನಾನು ಸುರಕ್ಷಿತವಾಗಿದ್ದೇನೆ / ಸಂದೇಶ ತಲುಪಿದೆ",
    im_safe_confirmed: "ದೃಢೀಕರಿಸಲಾಗಿದೆ • ಸುರಕ್ಷಿತವೆಂದು ದಾಖಲಾಗಿದೆ",
    im_safe_prompt: "ನಿಮ್ಮ ಕುಟುಂಬಕ್ಕೆ ಎಚ್ಚರಿಕೆ ಸಂದೇಶ ತಲುಪಿದೆ ಎಂದು ದೃಢೀಕರಿಸಿ",

    // Sighting Report
    report_section_title: "ಆನೆ ಕಂಡುಬಂದ ಬಗ್ಗೆ ವರದಿ ಮಾಡಿ",
    report_section_desc: "ಆನೆ ಹೆಜ್ಜೆಗುರುತು ಅಥವಾ ಹಿಂಡು ಕಂಡರೆ ತಕ್ಷಣ ವರದಿ ಮಾಡಿ ಗ್ರಾಮಸ್ಥರನ್ನು ರಕ್ಷಿಸಿ.",
    report_sector_prompt: "ವಲಯ ಸ್ಥಳವನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    report_count_prompt: "ಕಂಡುಬಂದ ಆನೆಗಳ ಸಂಖ್ಯೆ",
    report_count_1: "೧ (ಒಂಟಿ ಆನೆ)",
    report_count_2_5: "೨ - ೫ (ಸಣ್ಣ ಹಿಂಡು)",
    report_count_6_plus: "೬ ಕ್ಕಿಂತ ಹೆಚ್ಚು (ದೊಡ್ಡ ಹಿಂಡು)",
    report_count_unsure: "ಖಚಿತವಿಲ್ಲ / ಧ್ವನಿ ಮಾತ್ರ ಕೇಳಿಸಿದೆ",
    report_time_prompt: "ಯಾವ ಸಮಯದಲ್ಲಿ ಕಂಡಿತು?",
    report_time_now: "ಈಗಷ್ಟೇ (೧೦ ನಿಮಿಷದೊಳಗೆ)",
    report_time_30m: "ಸುಮಾರು ಅರ್ಧ ಗಂಟೆ ಮುಂಚೆ",
    report_time_1h: "ಒಂದು ಗಂಟೆಗಿಂತ ಮುಂಚೆ",
    report_photo_prompt: "ಫೋಟೋ ಸಾಕ್ಷ್ಯ (ಐಚ್ಛಿಕ)",
    report_note_prompt: "ವಿವರ (ಉದಾ: ಕೆರೆಯ ಬಳಿ, ಮಾವಿನ ತೋಟದ ಕಡೆಗೆ ಹೋಗುತ್ತಿದೆ)",
    report_submit_btn: "ವರದಿಯನ್ನು ಸಲ್ಲಿಸಿ",
    report_success: "ವರದಿ ದಾಖಲಾಗಿದೆ. ಅರಣ್ಯ ಸಿಬ್ಬಂದಿ ಪರಿಶೀಲಿಸುತ್ತಿದ್ದಾರೆ.",

    // Representative Tools
    rep_tools_title: "ಸಮುದಾಯ ಮುಖಂಡರ ಸಾಧನಗಳು (ಸುರೇಶ್ ಗೌಡ)",
    rep_broadcast_tab: "ಸಮುದಾಯಕ್ಕೆ ಸಂದೇಶ ಕಳುಹಿಸಿ",
    rep_audit_tab: "ಕುಟುಂಬಗಳ ಸುರಕ್ಷತಾ ತಪಾಸಣೆ",
    rep_note_tab: "ಎಚ್ಚರಿಕೆಗೆ ಟಿಪ್ಪಣಿ ಸೇರಿಸಿ",
    rep_template_pick: "ಸಿದ್ಧ ಸಂದೇಶಗಳು:",
    rep_tpl_1: "ಶಾಲಾ ರಸ್ತೆಯ ಬಳಿ ಆನೆ",
    rep_tpl_2: "ಇಂದು ರಾತ್ರಿ ಮನೆಯೊಳಗೆ ಇರಿ",
    rep_tpl_3: "ಆನೆಗಳು ಹಿಂತಿರುಗಿವೆ (All clear)",
    rep_broadcast_btn: "ಗ್ರಾಮಕ್ಕೆ ಪ್ರಕಟಣೆ ಕಳುಹಿಸಿ",
    rep_note_btn: "ಟಿಪ್ಪಣಿ ಸೇರಿಸಿ",
    rep_acks_title: "ಕುಟುಂಬಗಳ ಸ್ವೀಕೃತಿ ಪರಿಶೀಲನೆ",
    rep_ack_count_label: "ಸುರಕ್ಷಿತವೆಂದು ದೃಢಪಡಿಸಿದ ಮನೆಗಳು",
    rep_pending_count_label: "ದೃಢೀಕರಣ ಬಾಕಿ ಇರುವ ಮನೆಗಳು",

    // Protocols
    protocols_title: "ಸಮುದಾಯ ಸುರಕ್ಷತಾ ಮಾರ್ಗಸೂಚಿಗಳು",
    protocols_subtitle: "ಕರ್ನಾಟಕ ಅರಣ್ಯ ಇಲಾಖೆಯಿಂದ ಅನುಮೋದಿತ ವನ್ಯಜೀವಿ ಎನ್‌ಕೌಂಟರ್ ನಿಯಮಗಳು",
    dos_title: "ನೀವು ಮಾಡಲೇಬೇಕಾದ ಕೆಲಸಗಳು (DO's)",
    donts_title: "ನೀವು ಎಂದಿಗೂ ಮಾಡಬಾರದ ಕೆಲಸಗಳು (DON'Ts)",
    do_1_title: "ಮನೆಯೊಳಗೆ ಇರಿ",
    do_1_desc: "ಎಚ್ಚರಿಕೆಯ ಸಂದರ್ಭದಲ್ಲಿ ಕಾಂಕ್ರೀಟ್ ಅಥವಾ ಇಟ್ಟಿಗೆಯ ಗಟ್ಟಿ ಕಟ್ಟಡದೊಳಗೆ ಇರಿ.",
    do_2_title: "ಬೆಳಕು ಬೆಳಗಿಸಿ",
    do_2_desc: "ಆನೆಗಳು ಬೇಲಿ ದಾಟದಂತೆ ತಡೆಯಲು ಮನೆಯ ಹೊರಗಿನ ಕಾಂಪೌಂಡ್ ಹಾಗೂ ಸೌರ ದೀಪಗಳನ್ನು ಬೆಳಗಿಸಿ.",
    do_3_title: "ಜಾನುವಾರು ರಕ್ಷಿಸಿ",
    do_3_desc: "ದನ, ಕುರಿ ಮತ್ತು ಇತರ ಪ್ರಾಣಿಗಳನ್ನು ಸಂಜೆಯಾಗುವ ಮುನ್ನವೇ ಸುರಕ್ಷಿತ ಕೊಟ್ಟಿಗೆಗೆ ಕಟ್ಟಿಹಾಕಿ.",
    do_4_title: "ನೆರೆಹೊರೆಯವರಿಗೆ ತಿಳಿಸಿ",
    do_4_desc: "ಫೋನ್ ಮೂಲಕ ಅಥವಾ ಧ್ವನಿವರ್ಧಕದ ಮೂಲಕ ಹತ್ತಿರದ ಮನೆಗಳಿಗೆ ಆನೆ ಇರುವ ಮಾಹಿತಿ ನೀಡಿ.",

    dont_1_title: "ಆನೆಗಳ ಎದುರು ಹೋಗಬೇಡಿ",
    dont_1_desc: "ಆನೆಗಳ ಹತ್ತಿರ ಹೋಗುವುದು, ಕಿರುಚುವುದು ಅಥವಾ ಫ್ಲ್ಯಾಶ್ ಬಳಸಿ ಫೋಟೋ ತೆಗೆಯಬೇಡಿ; ಫ್ಲ್ಯಾಶ್ ಆನೆಗೆ ಕೋಪ ತರಿಸುತ್ತದೆ.",
    dont_2_title: "ಪಟಾಕಿ ಅಥವಾ ಕಲ್ಲು ಎಸೆಯಬೇಡಿ",
    dont_2_desc: "ಕಲ್ಲು ಅಥವಾ ಪಟಾಕಿ ಎಸೆದರೆ ಗಾಬರಿಗೊಂಡ ಆನೆ ಮನೆಗಳ ಮೇಲೆ ದಾಳಿ ಮಾಡಬಹುದು.",
    dont_3_title: "ಕಾರಿಡಾರ್ ಹಾದಿಯನ್ನು ತಡೆಯಬೇಡಿ",
    dont_3_desc: "ಆನೆಗಳು ಚಲಿಸುವ ಅರಣ್ಯದ ಸ್ವಾಭಾವಿಕ ದಾರಿಯಲ್ಲಿ ಟ್ರ್ಯಾಕ್ಟರ್ ಅಥವಾ ವಾಹನಗಳನ್ನು ನಿಲ್ಲಿಸಬೇಡಿ.",
    dont_4_title: "ರಾತ್ರಿ ಹೊಲಗಳಿಗೆ ಹೋಗಬೇಡಿ",
    dont_4_desc: "ಎಚ್ಚರಿಕೆಯ ಸ್ಥಿತಿಯಲ್ಲಿ ಸಂಜೆ ೭:೦೦ ರಿಂದ ಬೆಳಗ್ಗೆ ೬:೦೦ ರವರೆಗೆ ಏಕಾಂಗಿಯಾಗಿ ಹೊಲಗಳಿಗೆ ಹೋಗಬೇಡಿ.",

    // Emergency Contacts
    contacts_title: "ತ್ವರಿತ ತುರ್ತು ಸಂಪರ್ಕ ಸಂಖ್ಯೆಗಳು",
    contacts_subtitle: "ಕರ್ತವ್ಯನಿರತ ಅರಣ್ಯ ಗಸ್ತು ಮತ್ತು ಪೊಲೀಸ್ ಸಹಾಯವಾಣಿ ನೇರ ಸಂಪರ್ಕ.",

    // History
    history_title: "ಕಳೆದ ೩೦ ದಿನಗಳ ಎಚ್ಚರಿಕೆ ಇತಿಹಾಸ",
    history_subtitle: "ನಿಮ್ಮ ವಲಯದಲ್ಲಿ ದಾಖಲಾದ ಅಧಿಕೃತ ಮುನ್ನೆಚ್ಚರಿಕೆ ಹಾಗೂ ಆನೆ ಚಲನವಲನದ ವಿವರ.",
    history_filter_all: "ಎಲ್ಲಾ ಹಂತಗಳು",
    history_empty: "ಕಳೆದ ೩೦ ದಿನಗಳಲ್ಲಿ ಯಾವುದೇ ಎಚ್ಚರಿಕೆ ದಾಖಲಾಗಿಲ್ಲ.",

    // Simulation Bar
    dev_sim_title: "ಡೆಮೋ ಪರೀಕ್ಷಾ ಸ್ವಿಚ್ (Dev Simulate):",
    dev_sim_realtime: "ಲೈವ್ ಟೆಲಿಮೆಟ್ರಿ",

    // Map
    map_title: "ವಲಯ ಕಾರಿಡಾರ್ ಸಾಮೀಪ್ಯ ನಕ್ಷೆ",
    map_list_fallback: "ಪಟ್ಟಿ ರೂಪಕ್ಕೆ ಬದಲಾಯಿಸಿ (ಕಡಿಮೆ ಡೇಟಾ)",
    map_visual_view: "ನಕ್ಷೆ ರೂಪಕ್ಕೆ ಬದಲಾಯಿಸಿ"
  }
};

let currentLang = localStorage.getItem('villager_portal_lang') || 'en';

function getI18n(key) {
  if (VILLAGER_I18N[currentLang] && VILLAGER_I18N[currentLang][key]) {
    return VILLAGER_I18N[currentLang][key];
  }
  return VILLAGER_I18N['en'][key] || key;
}

function setLanguage(lang) {
  if (lang === 'kn' || lang === 'en') {
    currentLang = lang;
    localStorage.setItem('villager_portal_lang', lang);
    applyTranslations();
  }
}

function toggleLanguage() {
  setLanguage(currentLang === 'en' ? 'kn' : 'en');
}

function applyTranslations() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    const trans = getI18n(key);
    if (trans) {
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        el.placeholder = trans;
      } else {
        el.textContent = trans;
      }
    }
  });

  // Update language switcher button label
  const langBtn = document.getElementById('btn-lang-toggle');
  if (langBtn) {
    langBtn.innerHTML = currentLang === 'en' 
      ? '<i class="fa-solid fa-language"></i> ಕನ್ನಡ'
      : '<i class="fa-solid fa-language"></i> English';
  }

  // Notify custom listeners if any
  if (typeof window.onLanguageChanged === 'function') {
    window.onLanguageChanged(currentLang);
  }
}

// TODO: Native Kannada review for technical terms (Karnataka Forest Department linguistic standards)
