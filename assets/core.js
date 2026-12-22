(() => {
'use strict';
const F = window.F = {};
const ls = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
};
F.lang = ls.get('lang') === 'tr' ? 'tr' : 'en';
document.documentElement.lang = F.lang;
F.L = (en, tr) => (F.lang === 'tr' ? tr : en);
F.store = {
  get(k, d) { const v = ls.get('fx:' + k); if (v == null) return d; try { return JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { ls.set('fx:' + k, JSON.stringify(v)); }
};

/* tiny DOM helper: h('div.cls#id', {attrs}, ...children) */
F.h = (sel, attrs, ...kids) => {
  const m = sel.match(/^([a-z0-9-]+)?((?:[.#][\w-]+)*)$/i) || [];
  const el = document.createElement(m[1] || 'div');
  (m[2] || '').replace(/([.#])([\w-]+)/g, (_, t, n) => { t === '.' ? el.classList.add(n) : (el.id = n); });
  if (attrs && (typeof attrs !== 'object' || attrs instanceof Node || Array.isArray(attrs))) { kids.unshift(attrs); attrs = null; }
  for (const k in attrs || {}) {
    const v = attrs[k];
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (v === true) el.setAttribute(k, '');
    else if (v !== false && v != null) el.setAttribute(k, v);
  }
  const add = c => { if (c == null || c === false) return; if (Array.isArray(c)) c.forEach(add); else el.append(c.nodeType ? c : document.createTextNode(c)); };
  kids.forEach(add);
  return el;
};
F.$ = (s, r = document) => r.querySelector(s);
F.fmt = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
F.today = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
F.hm = d => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
F.shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
F.uid = () => Math.random().toString(36).slice(2, 9);
F.css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

/* segmented control */
F.seg = (opts, val, onChange) => {
  const el = F.h('div.seg');
  const set = v => { val = v; [...el.children].forEach(b => b.classList.toggle('on', b.dataset.v == v)); };
  opts.forEach(([v, label]) => el.append(F.h('button', { type: 'button', 'data-v': v, onclick: () => { set(v); onChange(v); } }, label)));
  set(val); el.set = set;
  return el;
};

/* progress ring */
F.ring = (size, kids) => {
  const r = 48 - 1.5, c = 2 * Math.PI * r;
  const box = F.h('div.ringbox', { style: { width: size, height: size, maxWidth: '82vw', maxHeight: '82vw' } });
  box.innerHTML = `<svg viewBox="0 0 96 96"><circle class="bg" cx="48" cy="48" r="${r}" stroke-width="1"/><circle class="fg" cx="48" cy="48" r="${r}" stroke-dasharray="${c}" stroke-dashoffset="${c}"/></svg>`;
  const fg = box.querySelector('.fg');
  box.append(F.h('div', { style: { position: 'relative', textAlign: 'center' } }, kids));
  box.set = p => { fg.style.strokeDashoffset = c * (1 - Math.max(0, Math.min(1, p))); };
  return box;
};

/* audio */
let ac;
F.ac = () => { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; };
F.tone = (freq = 660, dur = 1.2, vol = .18, type = 'sine', when = 0) => {
  try {
    const a = F.ac(), t = a.currentTime + when, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .05);
  } catch (e) {}
};
F.chime = (kind = 'end') => {
  if (kind === 'end') { F.tone(784, 1.8, .16); F.tone(1175, 2.2, .09, 'sine', .18); F.tone(1568, 2.4, .05, 'sine', .36); }
  else if (kind === 'soft') F.tone(523, 1.2, .1);
  else if (kind === 'tick') F.tone(1400, .06, .05, 'triangle');
  else if (kind === 'bad') F.tone(180, .25, .12, 'triangle');
};
F.bowl = (f = 220, vol = .22, dur = 7) => {
  try {
    const a = F.ac(), t = a.currentTime, out = a.createGain(); out.gain.value = vol; out.connect(a.destination);
    [[1, 1], [2.76, .5], [5.4, .25], [8.9, .12]].forEach(([m, g], i) => {
      const o = a.createOscillator(), gg = a.createGain(); o.frequency.value = f * m; o.detune.value = (Math.random() - .5) * 8;
      gg.gain.setValueAtTime(0, t); gg.gain.linearRampToValueAtTime(g, t + .01); gg.gain.exponentialRampToValueAtTime(.0001, t + dur / (1 + i * .6));
      const lfo = a.createOscillator(), lg = a.createGain(); lfo.frequency.value = 3 + i; lg.gain.value = g * .15; lfo.connect(lg).connect(gg.gain); lfo.start(t); lfo.stop(t + dur);
      o.connect(gg).connect(out); o.start(t); o.stop(t + dur);
    });
  } catch (e) {}
};
F.notify = (title, body) => {
  try { if ('Notification' in window && Notification.permission === 'granted' && document.hidden) new Notification(title, { body, icon: '/assets/icon.svg' }); } catch (e) {}
};
F.askNotify = () => { try { if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission(); } catch (e) {} };

/* keep screen awake while timers run */
let wl = null;
F.wake = async on => {
  try {
    if (on && !wl && navigator.wakeLock) { wl = await navigator.wakeLock.request('screen'); wl.addEventListener('release', () => { wl = null; }); }
    if (!on && wl) { wl.release(); wl = null; }
  } catch (e) {}
};

/* accurate timer: calls tick(remainingSec) ~4x/s; returns controller */
F.timer = ({ total, onTick, onEnd }) => {
  let left = total, run = false, endAt = 0, iv = 0;
  const loop = () => {
    left = Math.max(0, (endAt - Date.now()) / 1000);
    onTick && onTick(left);
    if (left <= 0) { stop(); onEnd && onEnd(); }
  };
  const start = () => { if (run || left <= 0) return; run = true; endAt = Date.now() + left * 1000; iv = setInterval(loop, 250); loop(); F.wake(true); };
  const stop = () => { run = false; clearInterval(iv); F.wake(false); };
  return {
    start, pause: stop,
    toggle() { run ? stop() : start(); },
    reset(t = total) { stop(); total = t; left = t; onTick && onTick(left); },
    get running() { return run; }, get left() { return left; }, get total() { return total; }
  };
};

/* log focused minutes to the streak calendar */
F.logFocus = mins => {
  if (!(mins > 0)) return;
  const s = F.store.get('streak', {}), k = F.today();
  s[k] = Math.round(((s[k] || 0) + mins) * 10) / 10;
  F.store.set('streak', s);
};

/* canvas that tracks its own size (and focus mode) */
F.canvas = (parent, onSize) => {
  const cv = F.h('canvas.cv'), ctx = cv.getContext('2d');
  const o = { cv, ctx, W: 0, H: 0 };
  const fit = first => { const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1; if (!r.width) return; o.W = r.width; o.H = r.height; cv.width = r.width * d; cv.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0); if (onSize) first === true ? queueMicrotask(() => onSize(o)) : onSize(o); };
  parent.append(cv);
  try { new ResizeObserver(() => fit()).observe(cv); } catch (e) { addEventListener('resize', () => fit()); }
  fit(true);
  o.pos = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  return o;
};
F.btn = (label, onclick, cls = '') => F.h('button.btn' + cls, { type: 'button', onclick }, label);
F.statRow = (el, pairs) => { el.innerHTML = ''; pairs.forEach(([v, l]) => el.append(F.h('div.stat', F.h('b', String(v)), F.h('span', l)))); };
F.best = (k, v, lower = true) => { const b = F.store.get('best:' + k, null); if (v != null && (b == null || (lower ? v < b : v > b))) { F.store.set('best:' + k, v); return v; } return b; };
F.key = (fn) => addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; fn(e); });
F.sleep = ms => new Promise(r => setTimeout(r, ms));
F.rand = (a, b) => a + Math.random() * (b - a);
F.pick = a => a[Math.random() * a.length | 0];
F.day = (key, def) => { const all = F.store.get(key, {}), k = F.today(); if (!all[k]) all[k] = typeof def === 'function' ? def() : JSON.parse(JSON.stringify(def)); return { all, d: all[k], save: () => F.store.set(key, all) }; };

/* tools registry */
F.tools = {};
F.tool = (slug, fn, how) => { F.tools[slug] = { fn, how }; };

/* theme */
F.theme = ls.get('theme') === 'dark' ? 'dark' : 'light';
document.documentElement.dataset.theme = F.theme;

const ICON = {
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
  full: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>'
};
F.ICON = ICON;
const brand = () => F.h('a.brand', { href: '/', 'aria-label': 'Argun Focus' }, F.h('span.ah', { html: F.argun ? F.argun('selam', { still: true }) : '' }), 'focus', F.h('i', 'by argun'));

function header() {
  const h = F.h;
  const langBtn = h('button.pill', { type: 'button', title: F.L('Türkçe', 'English'), 'aria-label': 'Language', onclick: () => { const n = F.lang === 'tr' ? 'en' : 'tr'; window.DIL ? DIL.set(n) : ls.set('lang', n); location.reload(); } },
    h('b' + (F.lang === 'en' ? '.on' : ''), 'EN'), h('b' + (F.lang === 'tr' ? '.on' : ''), 'TR'));
  const themeBtn = h('button.pill', { type: 'button', 'aria-label': F.L('Toggle theme', 'Temayı değiştir'), html: F.theme === 'dark' ? ICON.sun : ICON.moon });
  themeBtn.onclick = () => {
    F.theme = F.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = F.theme; ls.set('theme', F.theme);
    themeBtn.innerHTML = F.theme === 'dark' ? ICON.sun : ICON.moon;
    window.dispatchEvent(new Event('themechange'));
  };
  const el = h('header.hdr', h('div.wrap', brand(), h('nav',
    h('a.hm', { href: '/#all' }, F.L('All tools', 'Tüm araçlar')),
    h('a.hm', { href: 'https://argun.dev', rel: 'noopener' }, 'argun.dev ↗'),
    langBtn, themeBtn)));
  addEventListener('scroll', () => el.classList.toggle('sc', scrollY > 8), { passive: true });
  return el;
}
function footer() {
  const h = F.h;
  return h('footer.ftr', h('div.wrap',
    brand(),
    h('span', F.L('Small tools for a quieter mind.', 'Daha sakin bir zihin için küçük araçlar.')),
    h('nav',
      h('a', { href: '/legal/privacy/' }, F.L('Privacy Policy', 'Gizlilik Politikası')),
      h('a', { href: '/legal/terms/' }, F.L('Terms of Service', 'Kullanım Şartları')),
      h('a', { href: 'mailto:hello@argun.dev' }, 'hello@argun.dev'),
      h('a', { href: 'https://decoded.argun.dev/', rel: 'noopener' }, 'Decoded ↗'),
      h('a', { href: 'https://arena.argun.dev', rel: 'noopener' }, 'Argun Arena ↗'),
      h('a', { href: 'https://argun.dev', rel: 'noopener' }, 'argun.dev ↗')),
    h('div', { 'data-social': '' }),
    h('div.cp', '© ' + new Date().getFullYear() + ' Argun · ' + F.L('The Argun name and character belong to argun.dev. All rights reserved.', 'Argun adı ve karakteri argun.dev\'e aittir. Tüm hakları saklıdır.'))));
}
F.entry = slug => {
  const i = window.CATALOG.findIndex(c => c[0] === slug);
  if (i < 0) return null;
  const c = window.CATALOG[i], t = F.lang === 'tr' ? c[3] : c[2];
  return { i, slug: c[0], cat: c[1], name: t[0], desc: t[1], glyph: c[4] };
};

function toolPage(slug) {
  const h = F.h, e = F.entry(slug), def = F.tools[slug];
  if (!e || !def) return;
  document.title = e.name + ' · Argun Focus';
  const stage = h('div.stage');
  const fullBtn = h('button.pill', { type: 'button', title: F.L('Fullscreen', 'Tam ekran'), html: ICON.full + '<span>' + F.L('Focus mode', 'Odak modu') + '</span>' });
  const closeBtn = h('button.pill.stage-x', { type: 'button', 'aria-label': F.L('Exit focus mode', 'Odak modundan çık') }, '✕');
  F.max = on => {
    if (on === stage.classList.contains('max')) return;
    stage.classList.toggle('max', on); document.body.classList.toggle('noscroll', on);
    try { if (on && document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {}); if (!on && document.fullscreenElement) document.exitFullscreen(); } catch (er) {}
    setTimeout(() => dispatchEvent(new Event('resize')), 60);
  };
  fullBtn.onclick = () => F.max(true); closeBtn.onclick = () => F.max(false);
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) F.max(false); });
  addEventListener('keydown', ev => { if (ev.key === 'Escape') F.max(false); });
  stage.append(closeBtn);
  const N = window.CATALOG.length, prev = F.entry(window.CATALOG[(e.i - 1 + N) % N][0]), next = F.entry(window.CATALOG[(e.i + 1) % N][0]);
  const how = def.how ? def.how() : [];
  const tr = F.lang === 'tr', line = (window.ARGUN_LINES || {})[slug], more = (window.ARGUN_MORE || {})[e.cat] || [];
  const mood = (window.ARGUN_MOODS || {})[slug] || (window.ARGUN_MOOD || {})[e.cat] || 'selam';
  const tx = h('span.tx'), me = h('div.me', { role: 'button', tabindex: 0, 'aria-label': F.L('Argun, tap for another tip', 'Argun, başka bir ipucu için dokun'), html: F.argun ? F.argun(mood, { float: true }) : '' });
  let mi = -1;
  const talkNext = () => { if (!more.length) return; mi = (mi + 1) % more.length; F.say(tx, more[mi][tr ? 1 : 0]); me.classList.remove('hop'); void me.offsetWidth; me.classList.add('hop'); };
  me.onclick = talkNext; me.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); talkNext(); } };
  const talk = line ? h('div.talk', me, h('div.bub', h('span.who', 'Argun'), tx)) : null;
  const main = h('main.wrap.tp',
    h('a.crumb', { href: '/#all' }, '← ', F.L('All tools', 'Tüm araçlar'), ' / ', String(e.i + 1).padStart(2, '0'), ' ', window.CATS[e.cat][F.lang === 'tr' ? 1 : 0]),
    talk,
    h('div.th', h('div', h('h1', e.name), h('p', e.desc)), h('div.acts', fullBtn)),
    stage,
    /^(pomodoro|estimate)$/.test(slug) ? h('p.tmnote', F.L('Pomodoro® and Pomodoro Technique® are registered trademarks of Francesco Cirillo. Argun Focus is not affiliated with or endorsed by him.', 'Pomodoro® ve Pomodoro Technique®, Francesco Cirillo\'nun tescilli markalarıdır. Argun Focus onunla bağlantılı değildir ve onun tarafından onaylanmamıştır.')) : null,
    how.length ? h('div.how', how.map(([t, p]) => h('div', h('h4', t), h('p', p)))) : null,
    h('nav.pn',
      h('a', { href: '/' + prev.slug + '/' }, h('span', '← ' + F.L('Previous', 'Önceki')), h('b', prev.name)),
      h('a.nx', { href: '/' + next.slug + '/' }, h('span', F.L('Next', 'Sonraki') + ' →'), h('b', next.name))));
  document.body.append(main);
  if (line) setTimeout(() => F.say(tx, line[tr ? 1 : 0]), 350);
  F.argunLook && F.argunLook();
  def.fn(stage, F);
}

F.boot = () => {
  const b = document.body;
  b.prepend(header());
  const page = b.dataset.page;
  if (page === 'tool') toolPage(b.dataset.tool);
  else if (page === 'home' && F.home) F.home();
  else if (page === '404') { const m = b.querySelector('main'); if (m && F.argun) { m.classList.add('lost'); m.prepend(F.h('div.me', { html: F.argun('saskin', { float: true }) })); } }
  b.append(footer());
};
document.readyState === 'complete' ? setTimeout(F.boot) : document.addEventListener('DOMContentLoaded', F.boot);
})();
