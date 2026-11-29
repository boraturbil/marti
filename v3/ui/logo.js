/* PUSULLA görsel katman — piksel logo: gradyanlı "PUSULLA" yazısı. */
(function (global) {
  'use strict';
  var ui = global.PUSULLA && global.PUSULLA.ui;
  if (!ui) return;
  var LW = 132, LH = 40;

  function paperLogo(container) {
    var d = global.document, el = d.createElement('div');
    el.className = 'plogo'; el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'Pusulla');
    'Pusulla'.split('').forEach(function (ch, i) {
      var s = d.createElement('span'); s.textContent = ch; s.setAttribute('aria-hidden', 'true'); s.style.setProperty('--i', i); el.appendChild(s);
    });
    container.appendChild(el);
    return el;
  }

  function create(container) {
    if (global.PUSULLA.paper) return paperLogo(container);
    var cv = global.document.createElement('canvas');
    cv.width = LW; cv.height = LH;
    cv.className = 'logo';
    cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', 'PUSULLA');
    var c = cv.getContext('2d');
    c.imageSmoothingEnabled = false;
    container.appendChild(cv);
    var pf = ui.parts.pixfont;
    if (pf) {
      pf.draw(c, 'PUSULLA', LW / 2, 4, {
        scale: 3,
        align: 'center',
        gradient: ['#ffe7a8', '#ffe7a8', '#ffc46b', '#ffc46b', '#f2884f', '#f2884f', '#d9603f'],
        outline: '#1a1128', shadow: '#5a2a5e'
      });
    }
    return cv;
  }

  ui.parts.logo = { create: create };
})(typeof window !== 'undefined' ? window : globalThis);
