/* ==========================================================================
   WADE GONZALES — macOS-style desktop portfolio
   Plain JS, no build step. Window manager, dock magnification, menu bar,
   Finder, Spotlight, Quick Look, Control Centre, notifications and alerts.
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------ helpers */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var K = function () { return parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1; };
  var small = function () { return window.innerWidth <= 760; };
  var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function wait(ms, fn) { return setTimeout(fn, ms); }

  var os = $('#os'), desktop = $('#desktop'), iconsEl = $('#icons'), winLayer = $('#windows'),
      dockInner = $('#dockInner'), menuDrop = $('#menuDrop'), ctxMenu = $('#ctxMenu'), mbLeft = $('#mbLeft');

  /* ------------------------------------------------------------ icons (all drawn from the theme palette) */
  var T = function (inner, fill) { return '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><rect width="120" height="120" rx="27" fill="url(#' + (fill || 'gBlue') + ')"/><rect x=".75" y=".75" width="118.5" height="118.5" rx="26.5" fill="none" stroke="#fff8de" stroke-opacity=".35" stroke-width="1.5"/>' + inner + '</svg>'; };
  var IC = {
    finder: '<svg viewBox="0 0 120 120"><rect width="120" height="120" rx="27" fill="url(#gBlue)"/><path d="M27 0H58C53 38 54 82 62 120H27A27 27 0 0 1 0 93V27A27 27 0 0 1 27 0Z" fill="url(#gCream)"/><rect x="30" y="30" width="6.5" height="22" rx="3.2" fill="#12296e"/><rect x="83.500" y="30" width="6.5" height="22" rx="3.2" fill="#fff1be"/><path d="M26 82Q44 100 59 101" fill="none" stroke="#12296e" stroke-width="5" stroke-linecap="round"/><path d="M63 101Q78 100 94 82" fill="none" stroke="#fff1be" stroke-width="5" stroke-linecap="round"/><rect x=".75" y=".75" width="118.5" height="118.5" rx="26.5" fill="none" stroke="#fff8de" stroke-opacity=".35" stroke-width="1.5"/></svg>',
    intro: T('<rect x="28" y="18" width="62" height="82" rx="7" fill="#fff" stroke="#1a3daa" stroke-width="3.5"/><path d="M40 40H78M40 54H78M40 68H78M40 82H62" stroke="#1a3daa" stroke-width="5" stroke-linecap="round"/><path d="M82 72l16-16 9 9-16 16-12 3z" fill="#12296e"/>', 'gCream'),
    resume: T('<rect x="27" y="17" width="66" height="86" rx="6" fill="url(#gCream)"/><text x="60" y="73" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="40" fill="#1a3daa">CV</text><path d="M38 86H82" stroke="#1a3daa" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 8"/>'),
    contacts: T('<circle cx="58" cy="47" r="17" fill="#1a3daa"/><path d="M26 99C26 74 90 74 90 99Z" fill="#1a3daa"/><rect x="104" y="22" width="9" height="14" rx="3" fill="#12296e"/><rect x="104" y="42" width="9" height="14" rx="3" fill="#12296e"/><rect x="104" y="62" width="9" height="14" rx="3" fill="#12296e"/>', 'gCream'),
    messages: T('<path d="M60 22C36 22 18 37 18 56c0 10 5 19 13 25-1 8-5 14-11 18 11-1 20-5 26-10 4 1 8 2 12 2 24 0 42-15 42-35S84 22 60 22Z" fill="url(#gCream)"/><circle cx="42" cy="56" r="4.500" fill="#1a3daa"/><circle cx="60" cy="56" r="4.500" fill="#1a3daa"/><circle cx="78" cy="56" r="4.500" fill="#1a3daa"/>'),
    mail: T('<rect x="20" y="32" width="80" height="58" rx="9" fill="url(#gBlue)" stroke="#fff1be" stroke-width="3.500"/><path d="M24 40L60 68L96 40" fill="none" stroke="#fff1be" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>', 'gCream').replace('url(#gBlue)" stroke="#fff1be"', 'url(#gBlue)" stroke="#1a3daa"').replace('stroke="#fff1be" stroke-width="5"', 'stroke="#fff1be" stroke-width="5"'),
    video: T('<circle cx="60" cy="60" r="36" fill="url(#gCream)"/><path d="M52 42v36l30-18z" fill="#1a3daa"/>', 'gInk'),
    trash: T('<path d="M34 44H86L81 100Q80.500 104 76 104H44Q39.500 104 39 100Z" fill="#fff1be" fill-opacity=".22" stroke="#fff1be" stroke-width="4" stroke-linejoin="round"/><path d="M28 40H92M50 40V32H70V40" fill="none" stroke="#fff1be" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M50 54V90M60 54V90M70 54V90" stroke="#fff1be" stroke-width="3" stroke-linecap="round" opacity=".7"/>', 'gInk'),
    folder: '<svg viewBox="0 0 120 120"><path d="M8 30a8 8 0 0 1 8-8h28l11 11h49a8 8 0 0 1 8 8v54a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8Z" fill="#12296e"/><path d="M8 46a8 8 0 0 1 8-8h88a8 8 0 0 1 8 8v46a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8Z" fill="url(#gBlue)"/><path d="M16 38h88a8 8 0 0 1 8 8" fill="none" stroke="#fff8de" stroke-opacity=".5" stroke-width="2"/></svg>',
    doc: function (label) { return '<svg viewBox="0 0 120 120"><path d="M28 8h46l22 22v78a6 6 0 0 1-6 6H28a6 6 0 0 1-6-6V14a6 6 0 0 1 6-6Z" fill="url(#gCream)" stroke="#1a3daa" stroke-width="3.500" stroke-linejoin="round"/><path d="M74 8v18a4 4 0 0 0 4 4h18" fill="#fff1be" stroke="#1a3daa" stroke-width="3.500" stroke-linejoin="round"/><rect x="34" y="64" width="52" height="24" rx="5" fill="#1a3daa"/><text x="60" y="82" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="16" fill="#fff1be">' + label + '</text></svg>'; },
    // small UI glyphs
    back: '<svg viewBox="0 0 20 20" width="16" height="16"><path d="M12.500 4 6.500 10l6 6" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    fwd: '<svg viewBox="0 0 20 20" width="16" height="16"><path d="m7.500 4 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    grid: '<svg viewBox="0 0 20 20" width="15" height="15"><g fill="currentColor"><rect x="3" y="3" width="6" height="6" rx="1.200"/><rect x="11" y="3" width="6" height="6" rx="1.200"/><rect x="3" y="11" width="6" height="6" rx="1.200"/><rect x="11" y="11" width="6" height="6" rx="1.200"/></g></svg>',
    list: '<svg viewBox="0 0 20 20" width="15" height="15"><path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    plus: '<svg viewBox="0 0 20 20" width="15" height="15"><path d="M10 4v12M4 10h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    minus: '<svg viewBox="0 0 20 20" width="15" height="15"><path d="M4 10h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    share: '<svg viewBox="0 0 20 20" width="16" height="16"><path d="M10 12V3M6.500 6.500 10 3l3.500 3.500M5 9H4v8h12V9h-1" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    s_desk: '<svg viewBox="0 0 20 20"><rect x="2.500" y="3.500" width="15" height="10" rx="1.800" fill="none" stroke="currentColor" stroke-width="1.700"/><path d="M7 17h6M10 13.500V17" stroke="currentColor" stroke-width="1.700" stroke-linecap="round"/></svg>',
    s_folder: '<svg viewBox="0 0 20 20"><path d="M2.500 6a1.500 1.500 0 0 1 1.500-1.500h3.200l1.600 1.800H16A1.500 1.500 0 0 1 17.500 7.800V14A1.500 1.500 0 0 1 16 15.500H4A1.500 1.500 0 0 1 2.500 14Z" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linejoin="round"/></svg>',
    s_film: '<svg viewBox="0 0 20 20"><rect x="2.500" y="4" width="15" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.700"/><path d="m8.500 7.500 4 2.500-4 2.500Z" fill="currentColor"/></svg>',
    s_trash: '<svg viewBox="0 0 20 20"><path d="M4.500 6h11M8 6V4h4v2M5.500 6l.7 9.500h7.600l.7-9.500" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    close: '<svg viewBox="0 0 13 13"><path d="m3.800 3.800 5.400 5.400M9.200 3.800 3.800 9.200" stroke="currentColor" stroke-width="1.400" stroke-linecap="round"/></svg>',
    mini: '<svg viewBox="0 0 13 13"><path d="M3.200 6.500h6.600" stroke="currentColor" stroke-width="1.500" stroke-linecap="round"/></svg>',
    zoom: '<svg viewBox="0 0 13 13"><path d="M4 9V4.600h4.400M9 4v4.400H4.600" fill="none" stroke="currentColor" stroke-width="1.300" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  var TL = '<div class="tl"><i data-act="close">' + IC.close + '</i><i data-act="min">' + IC.mini + '</i><i data-act="zoom">' + IC.zoom + '</i></div>';

  /* ------------------------------------------------------------ file system */
  var uid = 0;
  function node(o) { o.id = 'n' + (++uid); o.children = o.children || null; return o; }
  function folder(name, kids, extra) { var n = node({ name: name, kind: 'folder', children: kids || [] }); (kids || []).forEach(function (k) { k.parent = n; }); if (extra) for (var k in extra) n[k] = extra[k]; return n; }
  function img(name, file, note) { return node({ name: name, kind: 'image', src: 'assets/' + file, ext: 'WebP image', note: note }); }

  var holl = folder('Classic Hollywood', [
    img('Gala Poster.webp', 'hollywood-poster.webp'), img('Certificate.webp', 'hollywood-certificate.webp'),
    img('Souvenir Card.webp', 'hollywood-invitation.webp'), img('Gala Ticket.webp', 'hollywood-ticket.webp'),
    img('Name Card.webp', 'hollywood-namecard.webp'), img('Table Number.webp', 'hollywood-tablenumber.webp')]);
  var iri = folder('Iridescence', [
    img('Gala Poster.webp', 'iridescence-poster.webp'), img('Certificate.webp', 'iridescence-certificate.webp'),
    img('Programme.webp', 'iridescence-programme.webp'), img('Appreciation Letter.webp', 'iridescence-letter.webp'),
    img('Table Number.webp', 'iridescence-tablenumber.webp'), img('Guest Pass.webp', 'iridescence-badge.webp')]);
  var rgs = folder('Responsible Gamers Society', [
    img('Header & Nav.webp', 'rgs-nav.webp'), img('Homepage Hero.webp', 'rgs-jersey.webp'),
    img('Game Selector.webp', 'rgs-esports.webp'), img('Merch Store.webp', 'rgs-store.webp')]);
  var vids = folder('Video Edits', [node({ name: 'Its Just Is.mp4', kind: 'video', src: 'assets/its%20just%20is.mp4', ext: 'MPEG-4 movie' })]);
  var projects = folder('Projects', [holl, iri, rgs, vids]);
  var trash = folder('Trash', []);
  var fResume = node({ name: 'Resume.pdf', kind: 'app', app: 'resume', badge: 'PDF', ext: 'PDF Document' });
  var fContact = node({ name: 'Contact Info.vcf', kind: 'app', app: 'contacts', badge: 'VCF', ext: 'vCard' });
  var fIntro = node({ name: 'Introduction.txt', kind: 'app', app: 'intro', badge: 'TXT', ext: 'Plain Text' });
  var fTesti = node({ name: 'Testimonials', kind: 'app', app: 'messages', folderIcon: true, ext: 'Folder' });
  var desk = folder('Desktop', [projects, fIntro, fResume, fContact, fTesti]);
  projects.parent = desk;

  function iconHTML(n) {
    if (n.kind === 'folder' || n.folderIcon) return IC.folder;
    if (n.kind === 'app') return IC.doc(n.badge);
    return '';
  }
  function kindOf(n) { return n.kind === 'folder' ? 'Folder' : (n.ext || 'Document'); }

  /* ------------------------------------------------------------ apps registry (dock + menu bar names) */
  var APPS = {
    finder:   { name: 'Finder',       icon: IC.finder },
    intro:    { name: 'About Me',     icon: IC.intro },
    resume:   { name: 'Resume',       icon: IC.resume },
    contacts: { name: 'Contacts',     icon: IC.contacts },
    mail:     { name: 'Mail',         icon: IC.mail },
    messages: { name: 'Testimonials', icon: IC.messages },
    video:    { name: 'Video Edits',  icon: IC.video },
    trash:    { name: 'Trash',        icon: IC.trash }
  };

  /* ------------------------------------------------------------ alerts, notifications */
  var modal = $('#modalLayer');
  function closeModal() { modal.hidden = true; modal.innerHTML = ''; document.removeEventListener('keydown', modalKeys, true); }
  var modalBtns = [];
  function modalKeys(e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeModal(); }
    else if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); var p = modalBtns.filter(function (b) { return b.primary; })[0]; if (p) p.fn(); closeModal(); }
  }
  function alertBox(o) {
    modal.innerHTML = '';
    var a = h('div', 'alert ' + (o.cls || ''));
    a.setAttribute('role', 'alertdialog');
    a.innerHTML = '<div class="ai">' + (o.icon || IC.finder) + '</div><h3>' + esc(o.title) + '</h3><p>' + (o.msg || '') + '</p>';
    var bw = h('div', 'btns'); modalBtns = o.buttons || [{ l: 'OK', primary: true, fn: function () {} }];
    modalBtns.forEach(function (b) {
      var bt = h('button', b.primary ? 'primary' : '', esc(b.l));
      bt.onclick = function () { closeModal(); if (b.fn) b.fn(); };
      bw.appendChild(bt);
    });
    a.appendChild(bw); modal.appendChild(a); modal.hidden = false;
    modal.onpointerdown = function (e) { if (e.target === modal) { a.classList.remove('shake'); void a.offsetWidth; a.classList.add('shake'); } };
    document.addEventListener('keydown', modalKeys, true);
    var f = $('button.primary', a) || $('button', a); if (f) f.focus({ preventScroll: true });
  }
  function aboutAlert(name) {
    if (name && name !== 'Finder') {
      return alertBox({ icon: (APPS[curAppKey()] || APPS.finder).icon, title: esc(name), msg: 'Part of Wade Gonzales’ portfolio.<br>Version 2026', buttons: [{ l: 'OK', primary: true }] });
    }
    alertBox({ cls: 'about', icon: '<img src="assets/logo-wg.webp" alt="">', title: 'Wade Gonzales', msg: 'Graphic &amp; UI/UX Designer<br>Iloilo, Philippines<br><br><b>Portfolio 2026</b> · Iloilo · 125% scale<br>Built with care, one halftone dot at a time.', buttons: [{ l: 'OK', primary: true }] });
  }
  function notify(o) {
    var box = $('#notifs'), n = h('div', 'notif', '<img src="' + (o.img || 'assets/logo-wg.webp') + '" alt=""><div><b>' + esc(o.title) + '</b><p>' + o.msg + '</p></div><small>now</small>');
    box.appendChild(n);
    function out() { if (!n.parentNode) return; n.classList.add('out'); wait(360, function () { n.remove(); }); }
    n.onclick = function () { out(); if (o.fn) o.fn(); };
    wait(o.ms || 7000, out);
  }

  /* ------------------------------------------------------------ window manager */
  var wins = [], zTop = 10, cascade = 0, active = null;
  function deskSize() { return { W: desktop.clientWidth, H: desktop.clientHeight }; }

  function openWin(o) {
    var s = deskSize(), k = K(), sm = small();
    var w = Math.min(o.w * k, s.W - 24 * k), hh = Math.min(o.h * k, s.H - 110 * k);
    var off = (cascade++ % 7) * 26 * k;
    var left = Math.max(8, (s.W - w) / 2 + off - 78 * k), top = Math.max(8, Math.min((s.H - hh) / 2 + off - 50 * k - 10, s.H - hh - 100 * k));
    var el = h('div', 'win' + (o.plain ? ' plain' : ''));
    el.style.cssText = 'left:' + left + 'px;top:' + top + 'px;width:' + w + 'px;height:' + hh + 'px';
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', o.title);
    var title = h('div', 'win-title', TL);
    var nameEl = h('div', 'win-name' + (o.center ? ' center' : ''), esc(o.title));
    var tools = h('div', 'win-tools');
    var body = h('div', 'win-body' + (o.bodyCls ? ' ' + o.bodyCls : ''));
    el.appendChild(title); el.appendChild(body);
    ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'].forEach(function (d) { var r = h('i', 'rz ' + d); r.dataset.d = d; el.appendChild(r); });
    var win = { el: el, body: body, tools: tools, nameEl: nameEl, titleBar: title, app: o.app, key: o.key || o.app, name: o.name || APPS[o.app].name, title: o.title, min: false, max: false, prev: null, onclose: o.onclose };
    if (o.pre) o.pre(win);       // lets an app insert toolbar items before the name
    title.appendChild(nameEl); title.appendChild(tools);
    winLayer.appendChild(el); wins.push(win);
    el.addEventListener('animationend', function (e) { if (e.animationName === 'winOpen') el.style.animation = 'none'; });
    el.addEventListener('pointerdown', function () { focusWin(win); }, true);
    wireTitle(win); wireResize(win);
    if (sm) { win.max = true; }
    o.build(win);
    focusWin(win); dockUpdate();
    return win;
  }
  function setTitle(win, t) { win.title = t; win.nameEl.textContent = t; win.el.setAttribute('aria-label', t); }

  function focusWin(win) {
    if (win.min) restoreWin(win);
    wins.forEach(function (x) { x.el.classList.toggle('inactive', x !== win); });
    win.el.style.zIndex = ++zTop; active = win; renderMenubar(); dockUpdate();
  }
  function blurAll() { wins.forEach(function (x) { x.el.classList.add('inactive'); }); active = null; renderMenubar(); }
  function topVisible() { var v = wins.filter(function (x) { return !x.min; }).sort(function (a, b) { return a.el.style.zIndex - b.el.style.zIndex; }); return v[v.length - 1] || null; }

  function closeWin(win) {
    if (win.closed) return; win.closed = true;
    win.el.style.animation = 'winClose .18s cubic-bezier(.16,1,.3,1) forwards'; win.el.style.pointerEvents = 'none';
    wins.splice(wins.indexOf(win), 1);
    if (win.onclose) win.onclose(win);
    wait(190, function () { win.el.remove(); });
    var nxt = topVisible(); if (nxt) focusWin(nxt); else { active = null; renderMenubar(); }
    dockUpdate();
  }
  function dockRect(key) { var d = $('.dk[data-key="' + key + '"]'); return d ? d.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight, width: 40, height: 40 }; }
  function minWin(win) {
    if (win.min || win.closed) return;
    var r = win.el.getBoundingClientRect(), t = dockRect(win.app === 'finder' ? 'finder' : win.app);
    var dx = t.left + t.width / 2 - (r.left + r.width / 2), dy = t.top + t.height / 2 - (r.top + r.height / 2);
    win.el.classList.add('minimizing');
    win.el.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(.08,.03)'; win.el.style.opacity = '0'; win.el.style.borderRadius = '40px';
    win.min = true; win._mt = win.el.style.transform;
    wait(560, function () { if (win.min) { win.el.style.display = 'none'; win.el.classList.remove('minimizing'); } });
    var nxt = topVisible(); if (nxt) focusWin(nxt); else { active = null; renderMenubar(); }
    dockUpdate();
  }
  function restoreWin(win) {
    if (!win.min) return; win.min = false;
    win.el.style.display = ''; win.el.classList.add('minimizing');
    win.el.style.transform = win._mt; win.el.style.opacity = '0';
    void win.el.offsetWidth;
    win.el.style.transform = ''; win.el.style.opacity = ''; win.el.style.borderRadius = '';
    wait(580, function () { win.el.classList.remove('minimizing'); });
  }
  function zoomWin(win) {
    if (small()) return;
    var el = win.el, s = deskSize(), k = K();
    el.classList.add('zooming');
    if (!win.max) {
      win.prev = { l: el.style.left, t: el.style.top, w: el.style.width, h: el.style.height };
      el.style.left = '0px'; el.style.top = '0px'; el.style.width = s.W + 'px'; el.style.height = (s.H - 92 * k) + 'px'; win.max = true; el.classList.add('maxed');
    } else {
      el.style.left = win.prev.l; el.style.top = win.prev.t; el.style.width = win.prev.w; el.style.height = win.prev.h; win.max = false; el.classList.remove('maxed');
    }
    wait(400, function () { el.classList.remove('zooming'); });
  }
  function wireTitle(win) {
    var el = win.el, bar = win.titleBar;
    bar.addEventListener('click', function (e) {
      var i = e.target.closest('[data-act]'); if (!i) return;
      var a = i.dataset.act; if (a === 'close') closeWin(win); else if (a === 'min') minWin(win); else zoomWin(win);
    });
    bar.addEventListener('dblclick', function (e) { if (!e.target.closest('button,input,.tl,.tb-seg')) zoomWin(win); });
    bar.addEventListener('pointerdown', function (e) {
      if (e.button || win.max || small() || e.target.closest('button,input,.tl,.tb-seg,.tb-search')) return;
      var s = deskSize(), sx = e.clientX, sy = e.clientY, ol = el.offsetLeft, ot = el.offsetTop, moved = false;
      bar.setPointerCapture(e.pointerId);
      function mv(ev) {
        if (!moved && Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) < 3) return;
        if (!moved) { moved = true; el.classList.add('dragging'); }
        var l = ol + ev.clientX - sx, t = ot + ev.clientY - sy;
        l = Math.max(-el.offsetWidth + 90, Math.min(s.W - 90, l)); t = Math.max(0, Math.min(s.H - 40, t));
        el.style.left = l + 'px'; el.style.top = t + 'px';
      }
      function up() { bar.removeEventListener('pointermove', mv); bar.removeEventListener('pointerup', up); bar.removeEventListener('pointercancel', up); el.classList.remove('dragging'); }
      bar.addEventListener('pointermove', mv); bar.addEventListener('pointerup', up); bar.addEventListener('pointercancel', up);
    });
  }
  function wireResize(win) {
    var el = win.el, k = K();
    $$('.rz', el).forEach(function (hd) {
      hd.addEventListener('pointerdown', function (e) {
        if (e.button || win.max) return; e.stopPropagation(); focusWin(win);
        var d = hd.dataset.d, sx = e.clientX, sy = e.clientY, L = el.offsetLeft, T = el.offsetTop, W = el.offsetWidth, H = el.offsetHeight, s = deskSize();
        var minW = 340 * k, minH = 220 * k;
        hd.setPointerCapture(e.pointerId);
        function mv(ev) {
          var dx = ev.clientX - sx, dy = ev.clientY - sy, l = L, t = T, w = W, hh = H;
          if (d.indexOf('e') > -1) w = Math.max(minW, W + dx);
          if (d.indexOf('s') > -1) hh = Math.max(minH, H + dy);
          if (d.indexOf('w') > -1) { w = Math.max(minW, W - dx); l = L + (W - w); }
          if (d.indexOf('n') > -1) { hh = Math.max(minH, H - dy); t = Math.max(0, T + (H - hh)); hh = H + (T - t); }
          el.style.left = l + 'px'; el.style.top = t + 'px'; el.style.width = w + 'px'; el.style.height = hh + 'px';
        }
        function up() { hd.removeEventListener('pointermove', mv); hd.removeEventListener('pointerup', up); hd.removeEventListener('pointercancel', up); }
        hd.addEventListener('pointermove', mv); hd.addEventListener('pointerup', up); hd.addEventListener('pointercancel', up);
      });
    });
  }
  function findWin(key) { return wins.filter(function (w) { return w.key === key; })[0]; }
  function curAppKey() { return active ? active.app : 'finder'; }

  /* ------------------------------------------------------------ apps: Finder */
  var VIEW = 'icons';
  function openFinder(startNode) {
    startNode = startNode || projects;
    var win = openWin({
      app: 'finder', title: startNode.name, w: 820, h: 520, key: 'finder-' + (++uid),
      pre: function (w) {
        w.hist = [startNode]; w.hi = 0; w.sel = null; w.q = '';
        w.backB = h('button', 'tb-btn', IC.back); w.fwdB = h('button', 'tb-btn', IC.fwd);
        w.backB.setAttribute('aria-label', 'Back'); w.fwdB.setAttribute('aria-label', 'Forward');
        var pair = h('div', 'tb-pair'); pair.appendChild(w.backB); pair.appendChild(w.fwdB); w.titleBar.appendChild(pair);
      },
      build: function (w) {
        var seg = h('div', 'tb-seg', '<button data-v="icons" class="on" aria-label="as Icons">' + IC.grid + '</button><button data-v="list" aria-label="as List">' + IC.list + '</button>');
        var search = h('input', 'tb-search'); search.placeholder = 'Search'; search.setAttribute('aria-label', 'Search');
        w.tools.appendChild(seg); w.tools.appendChild(search);
        var side = h('div', 'fd-side'), main = h('div', 'fd-main'), scroll = h('div', 'fd-scroll'), status = h('div', 'fd-status');
        main.appendChild(scroll); main.appendChild(status); w.body.appendChild(side); w.body.appendChild(main);
        var grid = h('div', 'fd-grid'); scroll.appendChild(grid);

        function cur() { return w.hist[w.hi]; }
        function go(n, push) {
          if (n.kind !== 'folder') return;
          if (push !== false) { w.hist = w.hist.slice(0, w.hi + 1); w.hist.push(n); w.hi = w.hist.length - 1; }
          w.sel = null; search.value = ''; w.q = ''; render();
        }
        w.go = go;
        function renderSide() {
          var items = [['Favorites'], ['Desktop', desk, 's_desk'], ['Projects', projects, 's_folder'], ['Classic Hollywood', holl, 's_folder'], ['Iridescence', iri, 's_folder'], ['UI/UX', rgs, 's_folder'], ['Video Edits', vids, 's_film'], [], ['Locations'], ['Trash', trash, 's_trash']];
          side.innerHTML = '';
          items.forEach(function (it) {
            if (!it.length) { side.appendChild(h('div', 'sp')); return; }
            if (it.length === 1) { side.appendChild(h('h6', '', it[0])); return; }
            var b = h('button', cur() === it[1] ? 'on' : '', IC[it[2]] + '<span>' + esc(it[0]) + '</span>');
            b.onclick = function () { go(it[1]); }; side.appendChild(b);
          });
        }
        function render() {
          var n = cur(); setTitle(w, n.name);
          w.backB.disabled = w.hi === 0; w.fwdB.disabled = w.hi >= w.hist.length - 1;
          renderSide();
          grid.className = 'fd-grid' + (VIEW === 'list' ? ' list' : ''); grid.innerHTML = '';
          var kids = (n.children || []).filter(function (c) { return !w.q || c.name.toLowerCase().indexOf(w.q) > -1; });
          if (!kids.length) { grid.innerHTML = '<div class="fd-empty">' + (n === trash ? 'Trash is empty' : (w.q ? 'No results' : 'Folder is empty')) + '</div>'; }
          kids.forEach(function (c) {
            var it = h('div', 'f-item'), ico = h('div', 'ico');
            if (c.kind === 'image') ico.innerHTML = '<img src="' + c.src + '" alt="" loading="lazy" decoding="async">';
            else if (c.kind === 'video') ico.innerHTML = '<video src="' + c.src + '#t=2" preload="metadata" muted playsinline></video>';
            else ico.innerHTML = iconHTML(c);
            it.appendChild(ico); it.appendChild(h('div', 'lbl', esc(c.name))); it.appendChild(h('div', 'kind', esc(kindOf(c))));
            it.dataset.id = c.id; it.tabIndex = 0;
            if (w.sel === c) it.classList.add('sel');
            it.addEventListener('pointerdown', function (e) { e.stopPropagation(); select(c, it); if (coarse || e.pointerType === 'touch') { /* tap opens on touch */ } });
            it.addEventListener('click', function (e) { if (coarse || small()) open(c, it); });
            it.addEventListener('dblclick', function () { open(c, it); });
            it.addEventListener('keydown', function (e) { if (e.key === 'Enter') open(c, it); if (e.key === ' ') { e.preventDefault(); e.stopPropagation(); quickLook(c, it); } });
            it.addEventListener('contextmenu', function (e) { e.preventDefault(); e.stopPropagation(); select(c, it); showCtx(e.clientX, e.clientY, [{ l: 'Open', fn: function () { open(c, it); } }, { l: 'Quick Look', fn: function () { quickLook(c, it); }, off: c.kind === 'folder' }]); });
            grid.appendChild(it);
          });
          var cnt = (n.children || []).length;
          status.textContent = w.sel ? '1 of ' + cnt + ' selected' : cnt + (cnt === 1 ? ' item' : ' items');
          back = null;
        }
        var back;
        function select(c, it) { w.sel = c; $$('.f-item', grid).forEach(function (x) { x.classList.toggle('sel', x === it); }); status.textContent = '1 of ' + (cur().children || []).length + ' selected'; }
        function open(c, it) {
          if (c.kind === 'folder') go(c);
          else if (c.kind === 'image') quickLook(c, it);
          else if (c.kind === 'video') openApp('video', c);
          else if (c.kind === 'app') openApp(c.app);
        }
        function quickLook(c, it) {
          if (c.kind === 'folder' || c.kind === 'app') { if (c.kind === 'app') openApp(c.app); return; }
          var list = (cur().children || []).filter(function (x) { return x.kind === 'image' || x.kind === 'video'; });
          openQL(list, list.indexOf(c), it);
        }
        w.quickLook = function () { if (w.sel) quickLook(w.sel, $('.f-item.sel', grid)); };
        w.backB.onclick = function () { if (w.hi > 0) { w.hi--; w.sel = null; render(); } };
        w.fwdB.onclick = function () { if (w.hi < w.hist.length - 1) { w.hi++; w.sel = null; render(); } };
        seg.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; VIEW = b.dataset.v; $$('button', seg).forEach(function (x) { x.classList.toggle('on', x === b); }); render(); });
        search.addEventListener('input', function () { w.q = search.value.trim().toLowerCase(); render(); });
        scroll.addEventListener('pointerdown', function (e) { if (e.target === scroll || e.target === grid) { w.sel = null; $$('.f-item.sel', grid).forEach(function (x) { x.classList.remove('sel'); }); status.textContent = (cur().children || []).length + ' items'; } });
        render();
      }
    });
    return win;
  }

  /* ------------------------------------------------------------ apps: About Me (TextEdit-style document) */
  var SOFT = [['ca', 'Canva'], ['in', 'Inkscape'], ['cc', 'CapCut'], ['fi', 'Figma'], ['ps', 'Photoshop'], ['ai', 'Illustrator'], ['pr', 'Premiere Pro'], ['ae', 'After Effects']];
  var JOBS = [
    ['2024–2025', 'UI/UX Design', 'Responsible Gamers Society', 'Designed a modern esports/gaming-inspired UI/UX with immersive visuals, intuitive navigation, and engaging user experience.'],
    ['2025–2026', 'Graphic Designer', 'College of Computer Studies, Asian College of Technology Multimedia', 'Designed creative visual materials for school events, including event branding, logos, announcements, social media graphics, posters, and promotional content, ensuring consistent and impactful communication across digital and print platforms.'],
    ['2026 – Current', 'Graphic Designer', 'Pelvini', 'Worked as a Graphic Designer for a watch company, creating brand assets, promotional materials, product visuals, and marketing content that enhanced the brand’s luxury appeal and visual identity across digital and print platforms.'],
    ['2026 – Current', 'Multimedia Specialist', 'SEIHA Global', 'Created multimedia content and visual materials, including graphic designs, video editing, animations, and digital assets to support marketing initiatives, brand communication, and promotional activities across various platforms.']
  ];
  function buildIntro(win) {
    var s = h('div', 'doc-scroll'), d = h('div', 'doc');
    d.innerHTML =
      '<div class="doc-hero"><div><h1>Hello, I’m Wade.</h1><p>I’m <em>Harvey Wade Gonzales</em> — an IT graduate from the Philippines who turns ideas into bold visuals. I specialize in branding, social media design, and event materials, with skills in video editing and web development on the side.</p></div>' +
      '<div class="photo"><img src="assets/wade-portrait.webp" alt="Halftone portrait of Harvey Wade Gonzales in a suit and tie"></div></div>' +
      '<h2>Education</h2><div class="edu"><b>Bachelor of Science in Information Technology</b>Asian College of Technology — Cebu City (2022–2026)</div>' +
      '<h2>Softwares</h2><div class="apps">' + SOFT.map(function (x) { return '<figure><img src="assets/' + x[0] + '.png" alt="" loading="lazy">' + x[1] + '</figure>'; }).join('') + '</div>' +
      '<h2>Work Experience</h2><div class="tline">' + JOBS.map(function (j) { return '<article><time>' + j[0] + '</time><h3>' + j[1] + '</h3><h4>' + j[2] + '</h4><p>' + j[3] + '</p></article>'; }).join('') + '</div>';
    s.appendChild(d); win.body.appendChild(s);
  }

  /* ------------------------------------------------------------ apps: Resume (Preview-style) */
  var PAPER =
    '<h1>Wade Gonzales</h1><div class="role">Multimedia Specialist · Graphic &amp; UI/UX Designer</div>' +
    '<div class="contact"><span>wadegonzales016@gmail.com</span><span>+63 9912934765</span><span>Iloilo, Philippines</span><span>github.com/wadegonzales</span><span>@lokishikun</span></div>' +
    '<h2>Profile</h2><p>IT graduate who turns ideas into bold visuals. Specialises in branding, social media design and event materials, with video editing and web development on the side.</p>' +
    '<h2>Experience</h2>' + JOBS.slice().reverse().map(function (j) { return '<div class="row"><span class="when">' + j[0] + '</span><b>' + j[1] + '</b><i>' + j[2] + '</i>' + j[3] + '</div>'; }).join('') +
    '<h2>Education</h2><div class="row"><span class="when">2022–2026</span><b>BS Information Technology</b><i>Asian College of Technology — Cebu City</i></div>' +
    '<h2>Software</h2><div class="chips">' + SOFT.map(function (x) { return '<span>' + x[1] + '</span>'; }).join('') + '</div>' +
    '<h2>Selected Work</h2><ul><li>Classic Hollywood — CCS Gala 2026 event visual identity</li><li>Iridescence — CCS Gala 2025 event visual identity</li><li>Responsible Gamers Society — esports UI/UX</li><li>Its Just Is — typography lyric video</li></ul>';
  function buildResume(win) {
    var z = 1, minus = h('button', 'tb-btn', IC.minus), plus = h('button', 'tb-btn', IC.plus), dl = h('button', 'tb-btn', IC.share);
    minus.setAttribute('aria-label', 'Zoom out'); plus.setAttribute('aria-label', 'Zoom in'); dl.setAttribute('aria-label', 'Download as PDF'); dl.title = 'Save as PDF';
    win.tools.appendChild(minus); win.tools.appendChild(plus); win.tools.appendChild(dl);
    var can = h('div', 'pv-canvas'), paper = h('div', 'paper', PAPER); can.appendChild(paper); win.body.classList.add('pv-body'); win.body.appendChild(can);
    function apply() { paper.style.transform = 'scale(' + z + ')'; paper.style.marginBottom = (paper.offsetHeight * (z - 1)) + 'px'; }
    minus.onclick = function () { z = Math.max(.6, z - .15); apply(); }; plus.onclick = function () { z = Math.min(1.6, z + .15); apply(); };
    dl.onclick = function () { $('#printSheet').innerHTML = '<div class="paper">' + PAPER + '</div>'; document.title = 'Wade Gonzales — Resume'; window.print(); document.title = 'Wade Gonzales — Portfolio'; };
    win.print = dl.onclick;
  }

  /* ------------------------------------------------------------ apps: Contacts */
  function buildContacts(win) {
    var side = h('div', 'ct-side', '<h6>All Contacts</h6><div class="ct-row on"><img src="assets/wade-portrait.webp" alt=""><span>Wade Gonzales</span></div>');
    var card = h('div', 'ct-card');
    card.innerHTML =
      '<div class="ct-head"><div class="av"><img src="assets/wade-portrait.webp" alt="Portrait of Wade"></div><div><h1>Harvey Wade Gonzales</h1><p>Graphic &amp; UI/UX Designer · Multimedia Specialist</p>' +
      '<div class="ct-actions"><a href="mailto:wadegonzales016@gmail.com"><svg viewBox="0 0 24 24" width="20" height="20"><rect x="3" y="6" width="18" height="13" rx="2.500" fill="none" stroke="currentColor" stroke-width="1.800"/><path d="m4 8 8 6 8-6" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linejoin="round"/></svg>mail</a>' +
      '<a href="tel:+639912934765"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M6.500 4h3l1.500 4-2 1.500a11 11 0 0 0 5.500 5.500l1.500-2 4 1.500v3a2 2 0 0 1-2 2A15 15 0 0 1 4.500 6a2 2 0 0 1 2-2Z" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linejoin="round"/></svg>call</a>' +
      '<a href="https://instagram.com/lokishikun" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="20" height="20"><rect x="4" y="4" width="16" height="16" rx="5" fill="none" stroke="currentColor" stroke-width="1.800"/><circle cx="12" cy="12" r="3.600" fill="none" stroke="currentColor" stroke-width="1.800"/><circle cx="16.800" cy="7.200" r="1" fill="currentColor"/></svg>social</a></div></div></div>' +
      '<div class="ct-field"><span>email</span><a href="mailto:wadegonzales016@gmail.com">wadegonzales016@gmail.com</a></div>' +
      '<div class="ct-field"><span>mobile</span><a href="tel:+639912934765">+63 9912934765</a></div>' +
      '<div class="ct-field"><span>GitHub</span><a href="https://github.com/wadegonzales" target="_blank" rel="noopener">github.com/wadegonzales</a></div>' +
      '<div class="ct-field"><span>Instagram</span><a href="https://instagram.com/lokishikun" target="_blank" rel="noopener">@lokishikun</a></div>' +
      '<div class="ct-field"><span>location</span><div>Iloilo, Philippines</div></div>' +
      '<div class="ct-field"><span>note</span><div>Open to internship, freelance and full-time opportunities.</div></div>';
    win.body.appendChild(side); win.body.appendChild(card);
  }

  /* ------------------------------------------------------------ apps: Messages (testimonials) */
  var CONVOS = [
    { n: 'Leif Jay De Sagun, PhD', r: 'Dean | ACT College of Computer Studies', i: 'testimonial-1.jpg', t: 'As Dean of the ACT College of Computer Studies, I have witnessed Wade’s creativity, dedication, and willingness to learn. He has consistently contributed quality visual materials that supported our academic programs, student activities, and college initiatives. His ability to transform ideas into clear and engaging designs, combined with his positive attitude and reliability, has made him a valuable member of our community. I am proud of his growth and confident that he will continue to excel in his future endeavors.' },
    { n: 'Jay Mar C. Vilvestre, MIT', r: 'ACT | Program Chair, ITE', i: 'testimonial-2.jpg', t: 'When it comes to graphics and multimedia, he is always my first choice. He is just one call away whenever I need creative support, regardless of the time, and is always willing to go the extra mile to ensure the best possible outcome. What sets him apart is not only his exceptional creativity and attention to detail, but also his dedication to refining every project until it meets or exceeds expectations. His professionalism, reliability, and consistently outstanding work make him someone I can confidently recommend to anyone seeking high-quality multimedia and design services.' },
    { n: 'Enrique Manal III', r: 'ACT | College of Computer Studies Multimedia Head', i: 'testimonial-3.jpg', t: 'I am proud to recommend this individual for his professionalism, dedication, and strong work ethic. As a graphic designer on the multimedia team I supervised, he consistently demonstrated commitment to delivering quality work on time, regardless of challenges. He is receptive to feedback, eager to learn, and continuously strives to improve his skills. As his instructor, I have witnessed his remarkable growth from a beginner to a highly skilled graphic designer. His passion, perseverance, and willingness to grow make him a valuable asset to any team. I am proud of his achievements and confident in his future success.' }
  ];
  function buildMessages(win) {
    var side = h('div', 'ms-side'), main = h('div', 'ms-main'), head = h('div', 'ms-head'), thread = h('div', 'ms-thread'), inp = h('div', 'ms-input', 'iMessage');
    main.appendChild(head); main.appendChild(thread); main.appendChild(inp); win.body.appendChild(side); win.body.appendChild(main);
    var timer;
    function show(i) {
      var c = CONVOS[i]; clearTimeout(timer);
      $$('.ms-conv', side).forEach(function (b, j) { b.classList.toggle('on', j === i); });
      head.innerHTML = '<img src="assets/' + c.i + '" alt=""><b>' + esc(c.n) + '</b><small>' + esc(c.r) + '</small>';
      thread.innerHTML = '<div class="ms-meta">Trusted by Professionals</div><div class="bubble me">Hi! Could you share a few words about working with me?</div><div class="bubble typing" id="typ"><i></i><i></i><i></i></div>';
      timer = wait(900, function () { var t = $('#typ', thread); if (!t) return; t.className = 'bubble'; t.removeAttribute('id'); t.textContent = c.t; thread.scrollTop = thread.scrollHeight; });
    }
    CONVOS.forEach(function (c, i) {
      var b = h('button', 'ms-conv', '<img src="assets/' + c.i + '" alt=""><span><b>' + esc(c.n.split(',')[0]) + '</b><small>' + esc(c.t.slice(0, 46)) + '…</small></span>');
      b.onclick = function () { show(i); }; side.appendChild(b);
    });
    win.select = show; show(0);
  }

  /* ------------------------------------------------------------ apps: Mail (compose) + QuickTime */
  function buildMail(win) {
    var send = h('button', 'send-btn', 'Send'); win.tools.appendChild(send);
    win.body.classList.add('ml-body');
    win.body.innerHTML = '<div class="ml-row"><label>To:</label><input value="wadegonzales016@gmail.com" readonly aria-label="To"></div><div class="ml-row"><label>Subject:</label><input id="mlSub" placeholder="Let’s work together" aria-label="Subject"></div><textarea class="ml-text" id="mlBody" placeholder="Hi Wade, …" aria-label="Message"></textarea>';
    send.onclick = function () {
      var sub = $('#mlSub', win.body).value || 'Hello from your portfolio', body = $('#mlBody', win.body).value;
      location.href = 'mailto:wadegonzales016@gmail.com?subject=' + encodeURIComponent(sub) + '&body=' + encodeURIComponent(body);
      notify({ title: 'Mail', msg: 'Opening your email app…', img: 'assets/logo-wg.webp', ms: 3500 });
    };
  }
  function buildVideo(win, n) {
    win.body.classList.add('qt-body');
    var v = h('video'); v.src = n.src; v.controls = true; v.autoplay = true; v.playsInline = true; v.setAttribute('aria-label', n.name);
    win.body.appendChild(v); win.onclose = function () { v.pause(); v.removeAttribute('src'); v.load(); };
    var p = v.play && v.play(); if (p && p.catch) p.catch(function () {});
  }

  /* ------------------------------------------------------------ app launcher */
  function openApp(key, arg) {
    var ex = findWin(key === 'video' ? 'video' : key);
    if (ex && key !== 'finder') { if (key === 'video' && arg) { ex.body.innerHTML = ''; buildVideoInto(ex, arg); } focusWin(ex); return ex; }
    var cfg = {
      intro:    { title: 'Introduction.txt', w: 760, h: 560, center: true, build: buildIntro },
      resume:   { title: 'Resume.pdf', w: 760, h: 640, center: true, build: buildResume },
      contacts: { title: 'Contacts', w: 700, h: 470, center: true, build: buildContacts },
      messages: { title: 'Testimonials', w: 820, h: 540, center: true, build: buildMessages },
      mail:     { title: 'New Message', w: 640, h: 460, center: true, build: buildMail },
      video:    { title: (arg || vids.children[0]).name, w: 780, h: 480, center: true, plain: true, build: function (w) { buildVideo(w, arg || vids.children[0]); } }
    }[key];
    if (key === 'finder') return openFinder(arg);
    if (!cfg) return;
    var run = function () { var w = openWin({ app: key, title: cfg.title, w: cfg.w, h: cfg.h, center: cfg.center, plain: cfg.plain, build: cfg.build }); };
    if (!isRunning(key)) bounce(key, run); else run();
  }
  function buildVideoInto(win, n) { setTitle(win, n.name); buildVideo(win, n); }
  function isRunning(key) { return key === 'finder' || wins.some(function (w) { return w.app === key; }); }

  /* ------------------------------------------------------------ Quick Look */
  var ql = $('#quicklook'), qlState = null;
  function openQL(list, idx, fromEl) {
    if (!list.length) return; qlState = { list: list, i: Math.max(0, idx) };
    ql.innerHTML = ''; ql.hidden = false;
    var box = h('div', 'ql');
    if (fromEl) { var r = fromEl.getBoundingClientRect(); box.style.setProperty('--fx', (r.left + r.width / 2 - innerWidth / 2) + 'px'); box.style.setProperty('--fy', (r.top + r.height / 2 - innerHeight / 2) + 'px'); }
    box.innerHTML = '<div class="ql-bar">' + TL + '<b></b></div><div class="ql-stage"></div>';
    ql.appendChild(box);
    var prev = h('button', 'ql-nav prev', IC.back), next = h('button', 'ql-nav next', IC.fwd);
    prev.setAttribute('aria-label', 'Previous'); next.setAttribute('aria-label', 'Next');
    prev.onclick = function (e) { e.stopPropagation(); stepQL(-1); }; next.onclick = function (e) { e.stopPropagation(); stepQL(1); };
    if (list.length > 1) { $('.ql-stage', box).appendChild(prev); $('.ql-stage', box).appendChild(next); }
    $('.tl i[data-act="close"]', box).onclick = closeQL; ql.onpointerdown = function (e) { if (e.target === ql) closeQL(); };
    paintQL();
  }
  function paintQL() {
    var n = qlState.list[qlState.i], st = $('.ql-stage', ql);
    $('.ql-bar b', ql).textContent = n.name + (qlState.list.length > 1 ? '  ·  ' + (qlState.i + 1) + ' of ' + qlState.list.length : '');
    $$('img,video', st).forEach(function (x) { x.remove(); });
    var m = n.kind === 'video' ? h('video') : h('img');
    if (n.kind === 'video') { m.src = n.src; m.controls = true; m.autoplay = true; m.playsInline = true; } else { m.src = n.src; m.alt = n.name; }
    st.insertBefore(m, st.firstChild);
  }
  function stepQL(d) { if (!qlState) return; var L = qlState.list.length; qlState.i = (qlState.i + d + L) % L; paintQL(); }
  function closeQL() {
    if (ql.hidden) return; var b = $('.ql', ql); if (b) b.classList.add('out');
    wait(190, function () { ql.hidden = true; ql.innerHTML = ''; qlState = null; });
  }

  /* ------------------------------------------------------------ desktop icons */
  var dIcons = [];
  function layoutIcons(force) {
    var s = deskSize(), k = K(), cw = 100 * k, ch = 106 * k, sm = small();
    var rows = Math.max(1, Math.floor((s.H - 24 * k) / ch)), cols = Math.max(1, Math.floor((s.W - 12 * k) / cw));
    dIcons.forEach(function (d, i) {
      if (d.moved && !force) return;
      var col, row, x, y;
      if (sm) { col = i % Math.min(cols, 4); row = Math.floor(i / Math.min(cols, 4)); x = 8 * k + col * cw + (s.W - Math.min(cols, 4) * cw) / 2 - 8 * k; y = 10 * k + row * ch; }
      else { col = Math.floor(i / rows); row = i % rows; x = s.W - 12 * k - cw * (col + 1) + 2 * k; y = 10 * k + row * ch; }
      d.el.style.left = x + 'px'; d.el.style.top = y + 'px'; d.moved = false;
    });
  }
  function buildIcons() {
    desk.children.forEach(function (n, i) {
      var el = h('div', 'd-icon', '<div class="ico">' + iconHTML(n) + '</div><span class="lbl">' + esc(n.name) + '</span>');
      el.style.opacity = '0'; el.dataset.id = n.id; el.tabIndex = 0;
      var d = { n: n, el: el, moved: false }; dIcons.push(d); iconsEl.appendChild(el);
      wireIcon(d);
      wait(500 + i * 90, function () { el.style.transition = 'opacity .5s var(--mac-ease), left .28s var(--mac-ease), top .28s var(--mac-ease)'; el.style.opacity = '1'; });
    });
    layoutIcons(true);
  }
  function selectIcons(list) { dIcons.forEach(function (d) { d.el.classList.toggle('sel', list.indexOf(d) > -1); }); }
  function selected() { return dIcons.filter(function (d) { return d.el.classList.contains('sel'); }); }
  function openDesk(n) {
    if (n.kind === 'folder') openFinder(n); else if (n.kind === 'app') openApp(n.app);
  }
  function wireIcon(d) {
    var el = d.el;
    el.addEventListener('pointerdown', function (e) {
      if (e.button === 2) { if (!el.classList.contains('sel')) selectIcons([d]); return; }
      e.stopPropagation(); blurAll(); closeFloaters();
      if (e.shiftKey || e.metaKey || e.ctrlKey) { el.classList.toggle('sel'); } else if (!el.classList.contains('sel')) selectIcons([d]);
      if (small()) return;
      var sx = e.clientX, sy = e.clientY, group = selected(), starts = group.map(function (g) { return [g, g.el.offsetLeft, g.el.offsetTop]; }), moved = false;
      el.setPointerCapture(e.pointerId);
      function mv(ev) {
        if (!moved && Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) < 5) return;
        if (!moved) { moved = true; group.forEach(function (g) { g.el.classList.add('dragging'); }); }
        starts.forEach(function (s) { s[0].el.style.left = (s[1] + ev.clientX - sx) + 'px'; s[0].el.style.top = (s[2] + ev.clientY - sy) + 'px'; });
      }
      function up() {
        el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
        if (!moved) return;
        var k = K(), cw = 108 * k, ch = 106 * k, sz = deskSize();
        starts.forEach(function (s) {
          var g = s[0]; g.el.classList.remove('dragging');
          var x = Math.round((g.el.offsetLeft - (sz.W % cw)) / cw) * cw + (sz.W % cw), y = 10 * k + Math.round((g.el.offsetTop - 10 * k) / ch) * ch;
          x = Math.max(4 * k, Math.min(sz.W - cw, x)); y = Math.max(10 * k, Math.min(sz.H - ch - 90 * k, y));
          g.el.style.left = x + 'px'; g.el.style.top = y + 'px'; g.moved = true;
        });
      }
      el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    });
    el.addEventListener('dblclick', function () { openDesk(d.n); });
    el.addEventListener('click', function () { if (small() || coarse) openDesk(d.n); });
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter') openDesk(d.n); });
    el.addEventListener('contextmenu', function (e) {
      e.preventDefault(); e.stopPropagation(); selectIcons([d]);
      showCtx(e.clientX, e.clientY, [{ l: 'Open', fn: function () { openDesk(d.n); } }, { sep: 1 }, { l: 'Get Info', fn: function () { alertBox({ icon: iconHTML(d.n), title: d.n.name, msg: kindOf(d.n) + ' · on Desktop', buttons: [{ l: 'OK', primary: true }] }); } }]);
    });
  }
  // rubber-band selection + blank desktop click
  (function () {
    var rb = $('#rubber');
    desktop.addEventListener('pointerdown', function (e) {
      if (e.button || e.target.closest('.win,.d-icon')) return;
      closeFloaters(); blurAll(); selectIcons([]);
      if (small()) return;
      var r0 = desktop.getBoundingClientRect(), sx = e.clientX - r0.left, sy = e.clientY - r0.top, on = false;
      function mv(ev) {
        var x = ev.clientX - r0.left, y = ev.clientY - r0.top;
        if (!on && Math.abs(x - sx) + Math.abs(y - sy) < 4) return; on = true; rb.hidden = false;
        var l = Math.min(x, sx), t = Math.min(y, sy), w = Math.abs(x - sx), hh = Math.abs(y - sy);
        rb.style.cssText = 'left:' + l + 'px;top:' + t + 'px;width:' + w + 'px;height:' + hh + 'px';
        selectIcons(dIcons.filter(function (d) { var a = d.el; return a.offsetLeft < l + w && a.offsetLeft + a.offsetWidth > l && a.offsetTop < t + hh && a.offsetTop + a.offsetHeight > t; }));
      }
      function up() { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); rb.hidden = true; }
      document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up);
    });
    desktop.addEventListener('contextmenu', function (e) {
      if (e.target.closest('.win')) return; e.preventDefault(); if (!e.target.closest('.d-icon')) { selectIcons([]); blurAll(); }
      if (e.target.closest('.d-icon')) return;
      showCtx(e.clientX, e.clientY, [{ l: 'New Folder', off: 1 }, { l: 'Get Info', fn: function () { aboutAlert(); } }, { sep: 1 },
        { l: 'Change Wallpaper…', fn: toggleWall }, { l: 'Clean Up', fn: function () { layoutIcons(true); } }, { sep: 1 }, { l: 'Open Spotlight', kbd: '⌘K', fn: openSpot }]);
    });
  })();

  /* ------------------------------------------------------------ dock */
  var DOCK = ['finder', 'intro', 'resume', 'contacts', 'mail', 'messages', 'video', '|', 'trash'];
  function buildDock() {
    DOCK.forEach(function (key) {
      if (key === '|') { dockInner.appendChild(h('div', 'dk-sep')); return; }
      var a = APPS[key], d = h('button', 'dk', '<span class="tip">' + a.name + '</span><div class="ic">' + a.icon + '</div><i class="dot"></i>');
      d.dataset.key = key; d.setAttribute('aria-label', a.name);
      d.addEventListener('click', function () { dockClick(key); });
      dockInner.appendChild(d);
    });
    dockUpdate();
  }
  function dockUpdate() { $$('.dk', dockInner).forEach(function (d) { d.classList.toggle('run', isRunning(d.dataset.key) && d.dataset.key !== 'trash'); }); }
  function bounce(key, then) {
    var d = $('.dk[data-key="' + key + '"]');
    if (d) { d.classList.remove('bounce'); void d.offsetWidth; d.classList.add('bounce'); wait(1050, function () { d.classList.remove('bounce'); }); }
    wait(260, then);
  }
  function dockClick(key) {
    if (key === 'trash') { var ex = wins.filter(function (w) { return w.app === 'finder' && w.hist && w.hist[w.hi] === trash; })[0]; if (ex) focusWin(ex); else openFinder(trash); return; }
    if (key === 'finder') { var fw = wins.filter(function (w) { return w.app === 'finder'; }); if (fw.length) { var m = fw.filter(function (w) { return w.min; })[0] || fw[fw.length - 1]; focusWin(m); } else openFinder(projects); return; }
    var w = findWin(key); if (w) { if (w.min || w !== active) focusWin(w); else minWin(w); return; }
    openApp(key);
  }
  // magnification (mouse only)
  (function () {
    var rafId = 0, mx = null;
    function frame() {
      rafId = 0; if (mx == null) return; var k = K(), base = 54 * k, max = 1.75, sig = 62 * k;
      $$('.dk', dockInner).forEach(function (d) {
        var r = d.getBoundingClientRect(), cx = r.left + r.width / 2, dist = Math.abs(mx - cx), sc = 1 + (max - 1) * Math.exp(-(dist * dist) / (2 * sig * sig));
        d.classList.add('live'); d.style.setProperty('--w', (base * sc) + 'px');
      });
    }
    dockInner.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse' || small()) return; mx = e.clientX; if (!rafId) rafId = requestAnimationFrame(frame); });
    dockInner.addEventListener('pointerleave', function () { mx = null; $$('.dk', dockInner).forEach(function (d) { d.classList.remove('live'); d.style.removeProperty('--w'); }); });
  })();

  /* ------------------------------------------------------------ menu bar */
  var openMenu = null;
  function menusFor(key) {
    var nm = (APPS[key] || APPS.finder).name, wn = active;
    var list = wins.map(function (w) { return { l: w.title, fn: function () { focusWin(w); } }; });
    return [
      ['File', [{ l: 'New Finder Window', kbd: '⌘N', fn: function () { openFinder(projects); } }, { sep: 1 }, { l: 'Close Window', kbd: '⌘W', fn: function () { if (active) closeWin(active); }, off: !wn },
        { l: 'Save Resume as PDF…', kbd: '⌘P', fn: function () { openApp('resume'); wait(420, function () { var r = findWin('resume'); if (r && r.print) r.print(); }); } }]],
      ['Edit', [{ l: 'Undo', kbd: '⌘Z', off: 1 }, { l: 'Redo', kbd: '⇧⌘Z', off: 1 }, { sep: 1 }, { l: 'Cut', kbd: '⌘X', off: 1 }, { l: 'Copy', kbd: '⌘C', off: 1 }, { l: 'Paste', kbd: '⌘V', off: 1 }, { sep: 1 }, { l: 'Select All', kbd: '⌘A', fn: function () { selectIcons(dIcons); } }]],
      ['View', [{ l: 'as Icons', fn: function () { VIEW = 'icons'; refreshFinders(); } }, { l: 'as List', fn: function () { VIEW = 'list'; refreshFinders(); } }, { sep: 1 }, { l: 'Change Wallpaper', fn: toggleWall }, { l: document.body.classList.contains('dock-hide') ? 'Show Dock' : 'Hide Dock', kbd: '⌥⌘D', fn: function () { document.body.classList.toggle('dock-hide'); } }]],
      ['Go', [{ l: 'Projects', fn: function () { openFinder(projects); } }, { l: 'Introduction', fn: function () { openApp('intro'); } }, { l: 'Resume', fn: function () { openApp('resume'); } }, { l: 'Contact Info', fn: function () { openApp('contacts'); } }, { l: 'Testimonials', fn: function () { openApp('messages'); } }, { l: 'Video Edits', fn: function () { openApp('video'); } }]],
      ['Window', [{ l: 'Minimize', kbd: '⌘M', fn: function () { if (active) minWin(active); }, off: !wn }, { l: 'Zoom', fn: function () { if (active) zoomWin(active); }, off: !wn }].concat(list.length ? [{ sep: 1 }].concat(list) : [])],
      ['Help', [{ l: 'Search', kbd: '⌘K', fn: openSpot }, { l: 'Contact Wade…', fn: function () { openApp('contacts'); } }]]
    ];
  }
  function refreshFinders() { wins.forEach(function (w) { if (w.app === 'finder' && w.go) { w.go(w.hist[w.hi], false); } }); }
  function renderMenubar() {
    var key = curAppKey(), nm = (APPS[key] || APPS.finder).name; if (active && active.app === 'finder') nm = 'Finder';
    mbLeft.innerHTML = '';
    var ap = h('button', 'mb-item mb-logo', '<img src="assets/logo-wg.webp" alt="WG">'); ap.setAttribute('aria-label', 'Apple menu');
    ap.onclick = function (e) { toggleMenu(ap, appleMenu()); }; ap.onmouseenter = function () { if (openMenu) toggleMenu(ap, appleMenu(), true); };
    mbLeft.appendChild(ap);
    var bold = h('button', 'mb-item bold', esc(nm)); bold.onclick = function () { toggleMenu(bold, appMenu(key, nm)); }; bold.onmouseenter = function () { if (openMenu) toggleMenu(bold, appMenu(key, nm), true); };
    mbLeft.appendChild(bold);
    menusFor(key).forEach(function (m) {
      var b = h('button', 'mb-item', m[0]);
      b.onclick = function () { toggleMenu(b, m[1]); }; b.onmouseenter = function () { if (openMenu) toggleMenu(b, m[1], true); };
      mbLeft.appendChild(b);
    });
  }
  function appleMenu() {
    return [{ l: 'About This Portfolio', fn: function () { aboutAlert(); } }, { sep: 1 }, { l: 'Change Wallpaper…', fn: toggleWall }, { l: 'Search…', kbd: '⌘K', fn: openSpot }, { sep: 1 },
      { l: 'Sleep', fn: lockScreen }, { l: 'Restart…', fn: function () { alertBox({ title: 'Are you sure you want to restart your computer now?', msg: 'The page will reload.', buttons: [{ l: 'Restart', primary: true, fn: function () { location.reload(); } }, { l: 'Cancel' }] }); } },
      { sep: 1 }, { l: 'Log Out Wade Gonzales…', kbd: '⇧⌘Q', fn: lockScreen }];
  }
  function appMenu(key, nm) {
    return [{ l: 'About ' + nm, fn: function () { aboutAlert(nm); } }, { sep: 1 }, { l: 'Hide ' + nm, kbd: '⌘H', fn: function () { if (active) minWin(active); }, off: !active },
      { sep: 1 }, { l: 'Quit ' + nm, kbd: '⌘Q', off: key === 'finder', fn: function () { wins.filter(function (w) { return w.app === key; }).forEach(closeWin); } }];
  }
  function menuHTML(items) {
    return items.map(function (it, i) {
      return it.sep ? '<div class="dd-sep"></div>' : '<div class="dd-item' + (it.off ? ' disabled' : '') + '" data-i="' + i + '"><span>' + esc(it.l) + '</span>' + (it.kbd ? '<kbd>' + it.kbd + '</kbd>' : '') + '</div>';
    }).join('');
  }
  function bindMenu(box, items) {
    box.onclick = function (e) {
      var it = e.target.closest('.dd-item'); if (!it || it.classList.contains('disabled')) return;
      var def = items[+it.dataset.i]; closeFloaters(); if (def.fn) def.fn();
    };
  }
  function toggleMenu(btn, items, keep) {
    if (openMenu === btn && !keep) { closeFloaters(); return; }
    var wasOpen = !!openMenu; closeFloaters(true);
    menuDrop.innerHTML = menuHTML(items); bindMenu(menuDrop, items);
    var r = btn.getBoundingClientRect(); menuDrop.style.left = Math.min(r.left, innerWidth - 240) + 'px'; menuDrop.style.top = (r.bottom + 1) + 'px'; menuDrop.hidden = false;
    menuDrop.style.animation = wasOpen ? 'none' : ''; btn.classList.add('open'); openMenu = btn;
  }
  function showCtx(x, y, items) {
    closeFloaters(); ctxMenu.innerHTML = menuHTML(items); bindMenu(ctxMenu, items); ctxMenu.hidden = false;
    var w = ctxMenu.offsetWidth, hh = ctxMenu.offsetHeight; ctxMenu.style.left = Math.min(x, innerWidth - w - 8) + 'px'; ctxMenu.style.top = Math.min(y, innerHeight - hh - 8) + 'px';
  }
  function closeFloaters(keepSpot) {
    if (openMenu) { openMenu.classList.remove('open'); openMenu = null; } menuDrop.hidden = true; ctxMenu.hidden = true;
    $('#control').hidden = true; $('#calendar').hidden = true; $('#mbControl').classList.remove('open'); $('#mbClock').classList.remove('open');
  }
  document.addEventListener('pointerdown', function (e) {
    if (e.target.closest('#menubar,.dropdown,.popover')) return; closeFloaters();
    if (!spot.hidden && !e.target.closest('.sp-box')) closeSpot();
  }, true);

  function toggleWall() {
    var n = os.dataset.wall === 'cream' ? 'blue' : 'cream'; os.dataset.wall = n;
    try { localStorage.setItem('wgWall', n); } catch (e) {}
  }

  /* ------------------------------------------------------------ status items: clock, calendar, control centre */
  var clock = $('#mbClock');
  function tick() {
    var d = new Date();
    clock.textContent = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) + '  ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    $('#lgDate').textContent = d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    $('#lgTime').textContent = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: false });
  }
  tick(); setInterval(tick, 15000);
  clock.onclick = function () {
    var c = $('#calendar'); if (!c.hidden) { closeFloaters(); return; } closeFloaters();
    var d = new Date(), y = d.getFullYear(), m = d.getMonth(), first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
    var g = '<i>S</i><i>M</i><i>T</i><i>W</i><i>T</i><i>F</i><i>S</i>'; for (var i = 0; i < first; i++) g += '<span></span>';
    for (var n = 1; n <= days; n++) g += '<span' + (n === d.getDate() ? ' class="today"' : '') + '>' + n + '</span>';
    c.innerHTML = '<div class="cal-h"><b>' + d.toLocaleDateString('en-US', { month: 'long' }) + '</b><span>' + y + '</span></div><div class="cal-g">' + g + '</div>'; c.hidden = false; clock.classList.add('open');
  };
  $('#mbControl').onclick = function () { var c = $('#control'); var was = !c.hidden; closeFloaters(); if (!was) { c.hidden = false; $('#mbControl').classList.add('open'); } };
  $$('[data-cc]').forEach(function (b) { b.onclick = function () { b.classList.toggle('on'); var s = $('small', b); if (s && /^(On|Off)$/.test(s.textContent)) s.textContent = b.classList.contains('on') ? 'On' : 'Off'; }; });
  $('#ccBright').oninput = function (e) { os.style.filter = e.target.value >= 100 ? '' : 'brightness(' + (e.target.value / 100) + ')'; };
  $('#mbBattery').onclick = function () { notify({ title: 'Battery', msg: '100% — fully charged and ready to design.', ms: 3200 }); };
  $('#mbWifi').onclick = function () { notify({ title: 'Wi-Fi', msg: 'Connected to Portfolio-5G.', ms: 3200 }); };

  /* ------------------------------------------------------------ Spotlight */
  var spot = $('#spotlight'), spIn = $('#spInput'), spRes = $('#spResults'), spItems = [], spSel = 0;
  function index() {
    var out = [];
    function add(name, kind, ico, fn, kw) { out.push({ name: name, kind: kind, ico: ico, fn: fn, kw: (kw || '').toLowerCase() }); }
    add('Introduction', 'Document', IC.intro, function () { openApp('intro'); }, 'about me bio education softwares work experience skills canva inkscape figma photoshop illustrator premiere after effects capcut');
    add('Resume.pdf', 'PDF Document', IC.resume, function () { openApp('resume'); }, 'cv resume download pdf');
    add('Contact Info', 'Contact', IC.contacts, function () { openApp('contacts'); }, 'email phone mobile github instagram location hire');
    add('Mail — New Message', 'Application', IC.mail, function () { openApp('mail'); }, 'email write message hire contact');
    add('Testimonials', 'Messages', IC.messages, function () { openApp('messages'); }, 'recommendation dean program chair reviews trusted');
    add('Projects', 'Folder', IC.folder, function () { openFinder(projects); }, 'portfolio work');
    [holl, iri, rgs, vids].forEach(function (f) { add(f.name, 'Folder', IC.folder, function () { openFinder(f); }, f === rgs ? 'ui ux esports gaming website design' : f === vids ? 'video editing motion lyric' : 'visual identity branding event gala'); });
    holl.children.concat(iri.children, rgs.children).forEach(function (n) { var p = n.parent; add((p.name + ' — ' + n.name.replace('.webp', '')), 'Image', '<img src="' + n.src + '" alt="">', function () { openQL(p.children, p.children.indexOf(n)); }, ''); });
    add('Its Just Is.mp4', 'Movie', IC.video, function () { openApp('video', vids.children[0]); }, 'typography lyric video edit');
    return out;
  }
  var INDEX = null;
  function openSpot() { closeFloaters(); if (!INDEX) INDEX = index(); spot.hidden = false; spIn.value = ''; runSpot(''); spIn.focus(); var b = $('.sp-box', spot); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; }
  function closeSpot() { spot.hidden = true; }
  function runSpot(q) {
    q = q.trim().toLowerCase(); var res;
    if (!q) res = INDEX.filter(function (x) { return /^(Introduction|Resume\.pdf|Contact Info|Projects|Testimonials)$/.test(x.name); });
    else res = INDEX.filter(function (x) { return x.name.toLowerCase().indexOf(q) > -1 || x.kw.indexOf(q) > -1; }).sort(function (a, b) { return (b.name.toLowerCase().indexOf(q) === 0) - (a.name.toLowerCase().indexOf(q) === 0); }).slice(0, 9);
    spItems = res; spSel = 0; spRes.innerHTML = '';
    if (!res.length) { if (q) spRes.innerHTML = '<li class="sp-h" style="height:44px;display:flex;align-items:center">No results for “' + esc(q) + '”</li>'; return; }
    spRes.appendChild(h('li', 'sp-h', q ? 'Top Hits' : 'Suggestions'));
    res.forEach(function (x, i) {
      var li = h('li', i === 0 ? 'on' : '', '<span class="si">' + x.ico + '</span><span>' + esc(x.name) + '</span><small>' + x.kind + '</small>');
      li.onmouseenter = function () { spSel = i; paintSpot(); }; li.onclick = function () { runItem(i); };
      spRes.appendChild(li);
    });
  }
  function paintSpot() { $$('li:not(.sp-h)', spRes).forEach(function (li, i) { li.classList.toggle('on', i === spSel); }); }
  function runItem(i) { var it = spItems[i]; if (!it) return; closeSpot(); it.fn(); }
  spIn.addEventListener('input', function () { runSpot(spIn.value); });
  spIn.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); spSel = Math.min(spItems.length - 1, spSel + 1); paintSpot(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); spSel = Math.max(0, spSel - 1); paintSpot(); }
    else if (e.key === 'Enter') { runItem(spSel); }
  });
  $('#mbSearch').onclick = function () { spot.hidden ? openSpot() : closeSpot(); };

  /* ------------------------------------------------------------ global keys */
  document.addEventListener('keydown', function (e) {
    var meta = e.metaKey || e.ctrlKey;
    if (!$('#login').classList.contains('gone')) return;
    if (meta && (e.key === 'k' || e.key === 'K' || (e.key === ' ' && e.metaKey))) { e.preventDefault(); spot.hidden ? openSpot() : closeSpot(); return; }
    if (e.key === 'Escape') { if (!ql.hidden) { closeQL(); return; } if (!spot.hidden) { closeSpot(); return; } closeFloaters(); return; }
    if (!ql.hidden) { if (e.key === 'ArrowRight') stepQL(1); else if (e.key === 'ArrowLeft') stepQL(-1); else if (e.key === ' ') { e.preventDefault(); closeQL(); } return; }
    if (e.key === ' ' && active && active.quickLook && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); active.quickLook(); }
  });

  /* ------------------------------------------------------------ login / boot */
  var login = $('#login'), booted = false;
  function unlock() {
    if (login.classList.contains('gone')) return;
    login.classList.add('gone'); document.body.classList.remove('dock-hide');
    if (!booted) {
      booted = true;
      wait(900, function () { notify({ title: 'Welcome to my portfolio', msg: 'Double-click a file on the desktop to open it, or press <b>⌘K</b> to search.', ms: 8000, fn: function () { openApp('intro'); } }); });
    }
  }
  function lockScreen() { closeFloaters(); login.classList.remove('gone'); tick(); if (!coarse) wait(300, function () { $('#lgPass').focus(); }); }
  $('#lgForm').addEventListener('submit', function (e) { e.preventDefault(); unlock(); });
  $('#lgSkip').onclick = unlock;
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !login.classList.contains('gone') && document.activeElement !== $('#lgPass')) unlock(); });

  /* ------------------------------------------------------------ init */
  try { var sw = localStorage.getItem('wgWall'); if (sw) os.dataset.wall = sw; } catch (e) {}
  document.body.classList.add('dock-hide');
  buildIcons(); buildDock(); renderMenubar();
  window.addEventListener('resize', function () { layoutIcons(false); });
  if (!coarse) wait(400, function () { $('#lgPass').focus({ preventScroll: true }); });
  if (/[?&]skip\b|#desktop/.test(location.search + location.hash)) unlock();
  window.__os = { openApp: openApp, openFinder: openFinder, unlock: unlock, wins: wins, projects: projects, openQL: openQL, minWin: minWin, zoomWin: zoomWin, focusWin: focusWin, closeWin: closeWin };
})();
