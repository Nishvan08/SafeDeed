/* SafeDeed — inline SVG icon set (stroke style, currentColor). No icon font. */
(function (global) {
  const s = (body, w = 24) =>
    `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

  const ICONS = {
    shield: s('<path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3z"/>'),
    shieldCheck: s('<path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/>'),
    check: s('<polyline points="20 6 9 17 4 12"/>'),
    checkCircle: s('<circle cx="12" cy="12" r="9"/><polyline points="16 10 11 15 8 12"/>'),
    alert: s('<path d="M12 3l9 16H3l9-16z"/><line x1="12" y1="10" x2="12" y2="14"/><line x1="12" y1="17.5" x2="12" y2="17.5"/>'),
    x: s('<line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>'),
    xCircle: s('<circle cx="12" cy="12" r="9"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>'),
    chevronDown: s('<polyline points="6 9 12 15 18 9"/>'),
    plus: s('<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>'),
    arrowRight: s('<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>'),
    arrowLeft: s('<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>'),
    menu: s('<line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>'),
    link: s('<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>'),
    coins: s('<ellipse cx="9" cy="7" rx="6" ry="3"/><path d="M3 7v5c0 1.7 2.7 3 6 3s6-1.3 6-3V7"/><path d="M15 12.5c2.5-.3 6-1.4 6-3.5"/><path d="M9 15v3c0 1.7 2.7 3 6 3s6-1.3 6-3v-6"/>'),
    scale: s('<line x1="12" y1="3" x2="12" y2="21"/><path d="M12 5l-7 2 3 6a3 3 0 0 1-6 0l3-6"/><path d="M12 5l7 2-3 6a3 3 0 0 0 6 0l-3-6"/><line x1="7" y1="21" x2="17" y2="21"/>'),
    mapPin: s('<path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>'),
    gavel: s('<path d="M14 4l6 6"/><path d="M11 7l6 6"/><path d="M8.5 9.5l-5 5a2.1 2.1 0 0 0 3 3l5-5"/><path d="M15 13l4 4"/><line x1="10" y1="21" x2="20" y2="21"/>'),
    file: s('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5z"/><polyline points="14 3 14 8 19 8"/>'),
    fileCheck: s('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5z"/><polyline points="14 3 14 8 19 8"/><polyline points="9 15 11 17 15 13"/>'),
    search: s('<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>'),
    bell: s('<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>'),
    chart: s('<line x1="4" y1="20" x2="20" y2="20"/><rect x="6" y="12" width="3" height="8"/><rect x="11" y="8" width="3" height="12"/><rect x="16" y="4" width="3" height="16"/>'),
    users: s('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),
    home: s('<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>'),
    handshake: s('<path d="M8 13l3 3 4-4 3 3"/><path d="M2 12l5-5 4 3 4-3 5 5-5 5-4-3-4 3-5-5z"/>'),
    landmark: s('<line x1="3" y1="21" x2="21" y2="21"/><line x1="4" y1="10" x2="4" y2="18"/><line x1="9" y1="10" x2="9" y2="18"/><line x1="15" y1="10" x2="15" y2="18"/><line x1="20" y1="10" x2="20" y2="18"/><polygon points="12 3 21 8 3 8 12 3"/>'),
    ruler: s('<path d="M3 15l6 6 12-12-6-6L3 15z"/><line x1="8" y1="10" x2="10" y2="12"/><line x1="11" y1="7" x2="13" y2="9"/><line x1="14" y1="4" x2="16" y2="6"/><line x1="5" y1="13" x2="7" y2="15"/>'),
    lock: s('<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'),
    print: s('<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>'),
    download: s('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>'),
    clock: s('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 16 14"/>'),
    sprout: s('<path d="M12 22V12"/><path d="M12 12C12 8 9 5 4 5c0 4 3 7 8 7z"/><path d="M12 14c0-3.3 2.7-6 6-6 0 3.3-2.7 6-6 6z"/>'),
    eye: s('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>'),
    compass: s('<circle cx="12" cy="12" r="9"/><polygon points="16 8 10 10 8 16 14 14 16 8"/>'),
  };

  global.ICONS = ICONS;
})(window);
