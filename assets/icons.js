/* Line-icon set (24 x 24, stroke = currentColor). Used by the maps, films and who's-involved diagrams.
   HEW_ICON(name, size, cls) returns an <svg> string for HTML; HEW_ICON_PATHS[name] is the raw markup for SVG use. */
(function () {
  "use strict";
  var P = {
    bank: '<path d="M3 9.5 12 4l9 5.5"/><path d="M4 9.5h16"/><path d="M6 10.5v7M10 10.5v7M14 10.5v7M18 10.5v7"/><path d="M4 17.5h16M3 20.5h18"/>',
    central: '<path d="M12 2.5v2"/><path d="M6.5 9.5a5.5 5 0 0 1 11 0"/><path d="M4 9.5h16"/><path d="M6 10.5v7M10 10.5v7M14 10.5v7M18 10.5v7"/><path d="M4 17.5h16M3 20.5h18"/>',
    gov: '<path d="M12 2.5v2"/><path d="M8 9a4 4 0 0 1 8 0"/><path d="M6.5 9h11v4h-11Z"/><path d="M2.5 13h19"/><path d="M4.5 13v6M8.5 13v6M12 13v6M15.5 13v6M19.5 13v6"/><path d="M2 21h20"/>',
    treasury: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M12 6.5v11"/><path d="M14.6 9c-.4-.9-1.4-1.4-2.6-1.4-1.4 0-2.6.8-2.6 1.9 0 2.7 5.2 1.4 5.2 4 0 1.1-1.2 1.9-2.6 1.9-1.3 0-2.3-.6-2.7-1.5"/>',
    bond: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M6.5 9h8M6.5 12h5"/><circle cx="16.5" cy="13.5" r="2.2"/><path d="M15.4 15.4 14.8 19M17.6 15.4l.6 3.6"/>',
    cash: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
    coins: '<ellipse cx="9" cy="6.5" rx="5.5" ry="2.5"/><path d="M3.5 6.5v4c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5v-4"/><path d="M3.5 10.5v4c0 1.4 2.5 2.5 5.5 2.5 1 0 1.9-.1 2.7-.3"/><ellipse cx="16" cy="14.5" rx="4.5" ry="2"/><path d="M11.5 14.5v3c0 1.1 2 2 4.5 2s4.5-.9 4.5-2v-3"/>',
    house: '<path d="M3 11 12 4l9 7"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-5.5h4V20"/>',
    person: '<circle cx="12" cy="7.5" r="3.5"/><path d="M5 20.5c.6-3.8 3.4-6 7-6s6.4 2.2 7 6"/>',
    people: '<circle cx="9" cy="8" r="3"/><path d="M3 19.5c.5-3.2 2.8-5 6-5s5.5 1.8 6 5"/><circle cx="17" cy="9" r="2.5"/><path d="M16.5 14.6c2.4.2 4 1.7 4.5 4.4"/>',
    briefcase: '<rect x="3" y="7.5" width="18" height="12" rx="2"/><path d="M9 7.5v-2a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5.5v2"/><path d="M3 12.5h18"/><path d="M11 12.5V14h2v-1.5"/>',
    factory: '<path d="M3 20.5V10l5 3v-3l5 3v-3l5 3V4.5h3v16Z"/><path d="M6.5 17h2M11.5 17h2"/>',
    store: '<path d="M4.5 11v9.5h15V11"/><path d="M3 10.5 4.8 5h14.4l1.8 5.5c0 1.2-1 2.2-2.3 2.2s-2.3-1-2.3-2.2c0 1.2-1 2.2-2.3 2.2s-2.3-1-2.3-2.2c0 1.2-1 2.2-2.3 2.2S6.8 11.7 6.8 10.5c0 1.2-1 2.2-2.3 2.2S3 11.7 3 10.5Z"/><path d="M10 20.5v-4.5h4v4.5"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3Z"/>',
    ship: '<path d="M2.5 14.5h19l-2.7 5h-13.6Z"/><path d="M5.5 14.5v-5h13v5"/><path d="M8.5 9.5v-3h7v3"/><path d="M12 4v2.5"/>',
    oil: '<path d="M12 3c3.6 4.6 6 8 6 11a6 6 0 0 1-12 0c0-3 2.4-6.4 6-11Z"/><path d="M9.5 15a2.5 2.5 0 0 0 2.5 2.5"/>',
    screen: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8.5 20h7M12 16v4"/><path d="M6 12.5l3-3 2.5 2 3.5-4 3 2.5"/>',
    exchange: '<path d="M2.5 8h19L12 3.5Z"/><rect x="4" y="8" width="16" height="12.5" rx="1"/><path d="M7 14l2.5-2 2.5 2 3-3 2 1.5"/><path d="M9 20.5v-3h6v3"/>',
    vault: '<rect x="3" y="4" width="18" height="15" rx="2"/><circle cx="12" cy="11.5" r="3.5"/><path d="M12 8v1.2M12 13.8V15M8.5 11.5h1.2M14.3 11.5h1.2"/><path d="M6 19v2M18 19v2"/>',
    scales: '<path d="M12 4v16M7.5 20.5h9"/><path d="M4.5 7.5h15"/><path d="M4.5 7.5 2 13a2.6 2.6 0 0 0 5 0Z"/><path d="M19.5 7.5 17 13a2.6 2.6 0 0 0 5 0Z"/><circle cx="12" cy="4" r="1.2"/>',
    shield: '<path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6Z"/><path d="M9 12l2 2 4-4"/>',
    network: '<circle cx="12" cy="5" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><circle cx="12" cy="12.5" r="2"/><path d="M12 7v3.5M10.4 13.7 6.6 16.8M13.6 13.7l3.8 3.1M7 18h10"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',
    card: '<rect x="2.5" y="5.5" width="19" height="13" rx="2"/><path d="M2.5 10h19M6 15h4"/>',
    chart: '<path d="M4 4v16h16"/><path d="M7.5 15l4-4 3 3 5-6"/>',
    swap: '<path d="M4 8h15l-3.5-3.5M20 16H5l3.5 3.5"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5v-3a4 4 0 0 1 8 0v3"/><path d="M12 14.5v2"/>',
    server: '<rect x="4" y="3.5" width="16" height="7" rx="1.5"/><rect x="4" y="13.5" width="16" height="7" rx="1.5"/><path d="M7.5 7h.01M7.5 17h.01M11 7h5.5M11 17h5.5"/>',
    pie: '<path d="M11 3.5a8.5 8.5 0 1 0 9.5 9.5H11Z"/><path d="M14 2.5A7.5 7.5 0 0 1 21.5 10H14Z"/>',
    star: '<path d="M12 3.5l2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8Z"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>',
    umbrella: '<path d="M3 12a9 9 0 0 1 18 0Z"/><path d="M12 12v6.5a2 2 0 0 0 4 0"/>',
    box: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9Z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
    percent: '<path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
    fire: '<path d="M12 21c-3.9 0-7-2.8-7-6.6 0-3.4 2.4-5.3 4-8.4.6 1.6 1.2 2.6 2.6 3.5C12.2 6.6 13.6 4.4 15 3c.4 3 4 5.6 4 10.8C19 18 15.9 21 12 21Z"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
    doc: '<path d="M6 3h8l4 4v14H6Z"/><path d="M14 3v4h4"/><path d="M9 12h6M9 15.5h6"/>',
    flag: '<path d="M5 21V4"/><path d="M5 4h11l-2 3.5 2 3.5H5"/>',
    stack: '<path d="M12 3 3 7.5l9 4.5 9-4.5Z"/><path d="M3 12l9 4.5 9-4.5"/><path d="M3 16.5 12 21l9-4.5"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l2.5 2.5M14 9l2 2"/>'
  };
  window.HEW_ICON_PATHS = P;
  window.HEW_ICON = function (name, size, cls) {
    var s = size || 24;
    return '<svg class="ico' + (cls ? " " + cls : "") + '" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[name] || "") + "</svg>";
  };
})();
