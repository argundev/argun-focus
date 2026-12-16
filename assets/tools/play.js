(() => {
const { h, L } = F;
const pop = (f = 900) => { try { const a = F.ac(), t = a.currentTime, len = a.sampleRate * .06, b = a.createBuffer(1, len, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); const s = a.createBufferSource(); s.buffer = b; const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 2; const g = a.createGain(); g.gain.value = .6; s.connect(bp).connect(g).connect(a.destination); s.start(t); } catch (e) {} };
const vib = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };

/* ---------- Bubble Wrap ---------- */
F.tool('bubble-wrap', (st) => {
  let n = F.store.get('pops', 0);
  const cnt = h('div.lbl');
  const sheet = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(52px,1fr))', gap: '8px', width: '100%', maxWidth: '680px', padding: '14px', borderRadius: '18px', background: 'linear-gradient(135deg,rgba(255,255,255,.06),rgba(255,255,255,.02))', border: '1px solid var(--line)', touchAction: 'none' } });
  const mk = () => { const b = h('div', { style: { aspectRatio: '1', borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, rgba(255,255,255,.55), rgba(255,255,255,.08) 45%, rgba(255,255,255,.03) 70%)', boxShadow: 'inset 0 -3px 6px rgba(0,0,0,.18), 0 2px 4px rgba(0,0,0,.15)', border: '1px solid rgba(255,255,255,.12)', transition: 'transform .08s', cursor: 'pointer' } }); b.dataset.on = 1; return b; };
  const popB = b => { if (b.dataset.on !== '1') return; b.dataset.on = 0; F.ac(); pop(F.rand(700, 1300)); vib(8); b.style.background = 'radial-gradient(circle at 50% 55%, rgba(0,0,0,.18), rgba(255,255,255,.03) 70%)'; b.style.transform = 'scale(.86)'; b.style.boxShadow = 'inset 0 2px 4px rgba(0,0,0,.25)'; n++; cnt.textContent = n.toLocaleString() + L(' pops', ' patlatma'); F.store.set('pops', n); if (![...sheet.children].some(x => x.dataset.on === '1')) setTimeout(fillSheet, 500); };
  const fillSheet = () => { sheet.innerHTML = ''; for (let i = 0; i < 60; i++) sheet.append(mk()); sheet.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 400 }); };
  let down = false;
  sheet.onpointerdown = e => { down = true; const b = e.target.closest('div[data-on]'); if (b) popB(b); };
  sheet.onpointermove = e => { if (!down) return; const b = document.elementFromPoint(e.clientX, e.clientY); if (b && b.dataset && b.dataset.on) popB(b); };
  addEventListener('pointerup', () => down = false);
  st.append(sheet, cnt, F.btn(L('New sheet', 'Yeni tabaka'), fillSheet, '.ghost.sm'));
  fillSheet(); cnt.textContent = n.toLocaleString() + L(' pops', ' patlatma');
}, () => [[L('Restless hands', 'Huzursuz eller'), L('Sometimes the fidget is the break. Thirty seconds here beats ten minutes in a feed.', 'Bazen kıpırdanmak moladır. Burada otuz saniye, bir akışta on dakikadan iyidir.')]]);

/* ---------- Fidget Spinner ---------- */
F.tool('spinner', (st) => {
  const cv = h('canvas', { style: { width: 'min(360px,80vw)', height: 'min(360px,80vw)', touchAction: 'none', cursor: 'grab' } }), ctx = cv.getContext('2d');
  let ang = 0, vel = 0, drag = null, best = F.store.get('best:spin', 0), lastTick = 0;
  const rpm = h('div.mid', { style: { fontFamily: 'var(--mono)', fontSize: '26px' } }, '0 rpm'), bl = h('div.note');
  const draw = () => {
    const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1; if (cv.width !== (r.width * d | 0)) { cv.width = r.width * d; cv.height = r.height * d; }
    ctx.setTransform(d, 0, 0, d, 0, 0); const W = r.width, c = W / 2, R = W * .32; ctx.clearRect(0, 0, W, W);
    ctx.save(); ctx.translate(c, c); ctx.rotate(ang);
    const acc = F.css('--acc'), fg = F.css('--fg'), card = F.css('--card');
    ctx.fillStyle = acc; ctx.beginPath(); for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 - Math.PI / 2; ctx.moveTo(0, 0); ctx.arc(Math.cos(a) * R, Math.sin(a) * R, W * .14, a - Math.PI / 2, a + Math.PI / 2); } ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, W * .17, 0, 7); ctx.fill();
    for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 - Math.PI / 2; ctx.fillStyle = card; ctx.beginPath(); ctx.arc(Math.cos(a) * R, Math.sin(a) * R, W * .09, 0, 7); ctx.fill(); ctx.strokeStyle = fg; ctx.lineWidth = 1.5; ctx.stroke(); }
    ctx.restore(); ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(c, c, W * .08, 0, 7); ctx.fill(); ctx.fillStyle = card; ctx.beginPath(); ctx.arc(c, c, W * .04, 0, 7); ctx.fill();
  };
  const angAt = e => { const r = cv.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); };
  cv.onpointerdown = e => { F.ac(); cv.setPointerCapture(e.pointerId); drag = { a: angAt(e), t: performance.now() }; vel *= .3; };
  cv.onpointermove = e => { if (!drag) return; const a = angAt(e), now = performance.now(); let d = a - drag.a; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; ang += d; vel = vel * .5 + d / Math.max(1, now - drag.t) * 16 * .5; drag = { a, t: now }; };
  cv.onpointerup = cv.onpointercancel = () => { drag = null; vel *= 1.4; };
  const loop = () => {
    if (!drag) { ang += vel; vel *= .994; if (Math.abs(vel) < .0005) vel = 0; }
    const r = Math.abs(vel) * 60 / (Math.PI * 2) * 60 | 0; rpm.textContent = r + ' rpm';
    if (r > best) { best = r; F.store.set('best:spin', best); } bl.textContent = L('Best: ', 'En iyi: ') + best + ' rpm';
    const now = performance.now(); if (vel && now - lastTick > Math.max(30, 400 - Math.abs(vel) * 2000)) { lastTick = now; F.tone(2200, .015, Math.min(.03, Math.abs(vel) * .1), 'triangle'); }
    draw(); requestAnimationFrame(loop);
  };
  st.append(cv, rpm, bl, h('div.note', L('Flick it hard. Then just watch.', 'Sertçe fiske at. Sonra sadece izle.'))); loop();
}, () => [[L('Watch it slow', 'Yavaşlamasını izle'), L('Following something as it gradually stops is a tiny exercise in patience.', 'Yavaş yavaş duran bir şeyi takip etmek, sabır için minik bir egzersizdir.')]]);

/* ---------- Kaleidoscope ---------- */
F.tool('kaleidoscope', (st) => {
  st.classList.add('flush'); st.style.background = '#08070a';
  const c = F.canvas(st, () => clear());
  let seg = 12, hue = Math.random() * 360, last = null, mirror = true;
  const clear = () => { const { ctx, W, H } = c; ctx.fillStyle = '#08070a'; ctx.fillRect(0, 0, W, H); };
  const line = (a, b) => {
    const { ctx, W, H } = c, cx = W / 2, cy = H / 2; hue = (hue + .6) % 360;
    ctx.strokeStyle = `hsla(${hue},85%,62%,.85)`; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.shadowBlur = 8; ctx.shadowColor = ctx.strokeStyle;
    for (let i = 0; i < seg; i++) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(i * Math.PI * 2 / seg); for (const m of mirror ? [1, -1] : [1]) { ctx.beginPath(); ctx.moveTo(a.x - cx, (a.y - cy) * m); ctx.lineTo(b.x - cx, (b.y - cy) * m); ctx.stroke(); } ctx.restore(); }
    ctx.shadowBlur = 0;
  };
  c.cv.onpointerdown = e => { last = c.pos(e); c.cv.setPointerCapture(e.pointerId); F.ac(); };
  c.cv.onpointermove = e => { if (!last) return; const p = c.pos(e); line(last, p); last = p; };
  c.cv.onpointerup = c.cv.onpointercancel = () => last = null;
  const sv = () => { const a = h('a', { href: c.cv.toDataURL('image/png'), download: 'mandala.png' }); a.click(); };
  const bar = h('div.row.c', { style: { position: 'absolute', bottom: '14px', left: 0, right: 0 } }, F.seg([[6, '6'], [8, '8'], [12, '12'], [16, '16']], seg, v => seg = +v), F.btn(L('Clear', 'Temizle'), clear, '.sm'), F.btn('↓ PNG', sv, '.sm'));
  st.append(bar);
}, () => [[L('No skill needed', 'Yetenek gerekmez'), L('Any scribble becomes symmetrical. It’s hard to make something ugly — which makes it very relaxing.', 'Her karalama simetrik olur. Çirkin bir şey yapmak zordur — bu da onu çok rahatlatıcı yapar.')]]);

/* ---------- Newton's Cradle ---------- */
F.tool('cradle', (st) => {
  st.classList.add('flush');
  const c = F.canvas(st);
  const N = 5; let balls = [], drag = -1;
  const setup = () => { balls = [...Array(N)].map(() => ({ a: 0, v: 0 })); };
  setup();
  const geo = () => { const W = c.W, H = c.H, r = Math.min(W / 16, 30), Lr = Math.min(H * .55, 260), x0 = W / 2 - (N - 1) * r, top = Math.max(40, H / 2 - Lr / 2 - r); return { r, Lr, x0, top }; };
  const posOf = (i, g) => ({ x: g.x0 + i * 2 * g.r + Math.sin(balls[i].a) * g.Lr, y: g.top + Math.cos(balls[i].a) * g.Lr });
  c.cv.onpointerdown = e => { F.ac(); const p = c.pos(e), g = geo(); for (let i = 0; i < N; i++) { const b = posOf(i, g); if (Math.hypot(b.x - p.x, b.y - p.y) < g.r * 1.6) { drag = i; c.cv.setPointerCapture(e.pointerId); } } };
  c.cv.onpointermove = e => { if (drag < 0) return; const p = c.pos(e), g = geo(), px = g.x0 + drag * 2 * g.r; let a = Math.atan2(p.x - px, p.y - g.top); a = Math.max(-1.1, Math.min(1.1, a));
    if (drag <= N / 2 - .5) a = Math.min(0, a); else if (drag >= N / 2) a = Math.max(0, a);
    for (let i = 0; i < N; i++) { const left = a < 0 ? i <= drag : i >= drag; balls[i].a = left ? a : 0; balls[i].v = 0; } };
  c.cv.onpointerup = c.cv.onpointercancel = () => drag = -1;
  const step = () => {
    const dt = 1 / 120;
    for (let k = 0; k < 2; k++) {
      balls.forEach((b, i) => { if (drag >= 0 && b.a !== 0 && ((b.a < 0 && i <= drag) || (b.a > 0 && i >= drag))) return; b.v += -9.8 / 2.4 * Math.sin(b.a) * dt; b.v *= .9996; b.a += b.v * dt; });
      for (let i = 0; i < N - 1; i++) { const A = balls[i], B = balls[i + 1]; if (A.a > B.a) { if (A.v > B.v) { const t = A.v; A.v = B.v; B.v = t; const sp = Math.abs(A.v - B.v); if (sp > .05) F.tone(2400 + Math.random() * 300, .03, Math.min(.12, sp * .12), 'triangle'); } const m = (A.a + B.a) / 2; A.a = B.a = m; } }
    }
  };
  const loop = () => {
    const { ctx, W, H } = c; if (W) { step(); const g = geo(); ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = F.css('--fg'); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(g.x0 - g.r * 2.5, g.top); ctx.lineTo(g.x0 + (N - 1) * 2 * g.r + g.r * 2.5, g.top); ctx.stroke();
      for (let i = 0; i < N; i++) { const p = posOf(i, g), px = g.x0 + i * 2 * g.r; ctx.strokeStyle = F.css('--line2'); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px - g.r * .6, g.top); ctx.lineTo(p.x, p.y); ctx.lineTo(px + g.r * .6, g.top); ctx.stroke();
        const gr = ctx.createRadialGradient(p.x - g.r * .35, p.y - g.r * .35, 1, p.x, p.y, g.r); gr.addColorStop(0, '#fff'); gr.addColorStop(.3, '#c9c4bb'); gr.addColorStop(1, '#4b4740'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(p.x, p.y, g.r * .98, 0, 7); ctx.fill(); } }
    requestAnimationFrame(loop);
  };
  st.append(h('div.row.c', { style: { position: 'absolute', bottom: '14px', left: 0, right: 0 } }, F.btn(L('Swing one', 'Birini salla'), () => { setup(); balls[0].a = -.8; }, '.sm'), F.btn(L('Swing two', 'İkisini salla'), () => { setup(); balls[0].a = balls[1].a = -.8; }, '.sm'), F.btn(L('Stop', 'Durdur'), setup, '.sm.ghost')));
  balls[0].a = -.7; loop();
}, () => [[L('Drag a ball', 'Bir topu sürükle'), L('Pull one or more balls to the side and let go. The rhythm is oddly hypnotic.', 'Bir ya da daha fazla topu yana çek ve bırak. Ritmi tuhaf biçimde hipnotiktir.')]]);

/* ---------- Flow Field ---------- */
F.tool('flow-field', (st) => {
  st.classList.add('flush'); st.style.background = '#07080a';
  const c = F.canvas(st, () => { ps = []; clear(); });
  let ps = [], t = 0, mouse = null, hue = F.rand(0, 360);
  const clear = () => { c.ctx.fillStyle = '#07080a'; c.ctx.fillRect(0, 0, c.W, c.H); };
  const n = (x, y) => Math.sin(x * .004 + t) * Math.cos(y * .005 - t * .7) + Math.sin((x + y) * .002 + t * .3);
  c.cv.onpointermove = e => mouse = c.pos(e); c.cv.onpointerleave = () => mouse = null;
  c.cv.onpointerdown = e => { mouse = c.pos(e); hue = (hue + 40) % 360; };
  const loop = () => {
    const { ctx, W, H } = c; if (W) {
      if (!ps.length) ps = [...Array(Math.min(2200, W * H / 180 | 0))].map(() => ({ x: Math.random() * W, y: Math.random() * H, l: Math.random() * 200 }));
      t += .0015; ctx.fillStyle = 'rgba(7,8,10,.06)'; ctx.fillRect(0, 0, W, H); ctx.lineWidth = 1;
      ps.forEach(p => {
        let a = n(p.x, p.y) * Math.PI * 2; if (mouse) { const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy); if (d < 140) a += (140 - d) / 140 * Math.PI * Math.sign(dx * 0 + 1); }
        const x2 = p.x + Math.cos(a) * 1.4, y2 = p.y + Math.sin(a) * 1.4;
        ctx.strokeStyle = `hsla(${(hue + p.y / H * 60) % 360},70%,65%,.35)`; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(x2, y2); ctx.stroke();
        p.x = x2; p.y = y2; p.l--; if (p.l < 0 || p.x < 0 || p.x > W || p.y < 0 || p.y > H) { p.x = Math.random() * W; p.y = Math.random() * H; p.l = 100 + Math.random() * 200; }
      });
    }
    requestAnimationFrame(loop);
  };
  st.append(h('div.note', { style: { position: 'absolute', bottom: '14px', left: 0, right: 0, margin: 'auto', color: '#6b6f7a' } }, L('Move to stir · tap to shift colour', 'Karıştırmak için gezdir · renk için dokun')));
  loop();
}, () => [[L('Generative calm', 'Üretken sakinlik'), L('Each particle follows the same slow-changing current. No two minutes look the same.', 'Her parçacık aynı yavaşça değişen akıntıyı izler. Hiçbir iki dakika aynı görünmez.')]]);

/* ---------- Stack ---------- */
F.tool('stack', (st) => {
  st.classList.add('flush');
  const c = F.canvas(st);
  let tower = [], cur = null, score = 0, over = true, cam = 0, dir = 1, speed = 2.4, pieces = [];
  const BH = 26;
  const reset = () => { const w = Math.min(c.W * .55, 260); tower = [{ x: c.W / 2 - w / 2, w }]; score = 0; speed = 2.4; cam = 0; pieces = []; spawn(); over = false; hud.textContent = '0'; };
  const spawn = () => { const top = tower[tower.length - 1]; dir = tower.length % 2 ? 1 : -1; cur = { x: dir > 0 ? -top.w : c.W, w: top.w }; };
  const drop = () => {
    F.ac(); if (over) { reset(); return; }
    const top = tower[tower.length - 1], l = Math.max(cur.x, top.x), r = Math.min(cur.x + cur.w, top.x + top.w);
    if (r <= l) { over = true; pieces.push({ x: cur.x, y: tower.length, w: cur.w, vy: 0 }); cur = null; F.chime('bad'); const b = F.best('stack', score, false); hud.textContent = score + ' · ' + L('best ', 'en iyi ') + b; return; }
    const perfect = Math.abs(cur.x - top.x) < 4;
    if (perfect) { tower.push({ x: top.x, w: top.w }); F.tone(660 + Math.min(score, 20) * 30, .25, .1); }
    else { tower.push({ x: l, w: r - l }); const cutX = cur.x < top.x ? cur.x : r, cutW = cur.w - (r - l); pieces.push({ x: cutX, y: tower.length - 1, w: cutW, vy: 0 }); F.tone(330 + Math.min(score, 20) * 15, .12, .08, 'triangle'); }
    score++; hud.textContent = score; speed = Math.min(7, speed + .12); spawn();
  };
  c.cv.onpointerdown = drop; F.key(e => { if (e.code === 'Space') { e.preventDefault(); drop(); } });
  const hud = h('div', { style: { position: 'absolute', top: '18px', left: 0, right: 0, textAlign: 'center', font: '300 48px var(--serif)', pointerEvents: 'none' } }, L('Tap to start', 'Başlamak için dokun'));
  const loop = () => {
    const { ctx, W, H } = c; if (W) {
      const base = H - 40, target = Math.max(0, tower.length * BH - H * .5); cam += (target - cam) * .08;
      if (cur && !over) { cur.x += speed * dir; if (cur.x > W - cur.w * .2 || cur.x < -cur.w * .8) dir *= -1; }
      ctx.clearRect(0, 0, W, H);
      const y = i => base - i * BH + cam;
      tower.forEach((b, i) => { ctx.fillStyle = `hsl(${(20 + i * 9) % 360},70%,${55 - (i % 2) * 6}%)`; ctx.fillRect(b.x, y(i) - BH, b.w, BH - 2); });
      if (cur) { ctx.fillStyle = `hsl(${(20 + tower.length * 9) % 360},70%,60%)`; ctx.fillRect(cur.x, y(tower.length) - BH, cur.w, BH - 2); }
      pieces.forEach(p => { p.vy += .4; p.yy = (p.yy || 0) + p.vy; ctx.fillStyle = F.css('--line2'); ctx.fillRect(p.x, y(p.y) - BH + p.yy, p.w, BH - 2); }); pieces = pieces.filter(p => p.yy < H);
    }
    requestAnimationFrame(loop);
  };
  st.append(hud); setTimeout(() => { if (c.W) { const w = Math.min(c.W * .55, 260); tower = [{ x: c.W / 2 - w / 2, w }]; } }, 50); loop();
}, () => [[L('Timing', 'Zamanlama'), L('Perfect drops keep the block full width. Watch the rhythm, not the block.', 'Kusursuz bırakışlar bloğu tam genişlikte tutar. Bloğu değil, ritmi izle.')]]);

/* ---------- Ink Drops ---------- */
F.tool('ink', (st) => {
  st.classList.add('flush'); st.style.background = '#f1ece2';
  const c = F.canvas(st, () => clear());
  const inks = [[20, 30, 60], [140, 30, 40], [20, 90, 90], [200, 120, 30], [60, 40, 120]];
  let ki = 0, blobs = [];
  const clear = () => { c.ctx.fillStyle = '#f1ece2'; c.ctx.fillRect(0, 0, c.W, c.H); blobs = []; };
  const drop = (x, y) => { F.ac(); F.tone(F.rand(180, 260), .6, .06); const [r, g, b] = inks[ki]; for (let i = 0; i < 90; i++) { const a = Math.random() * Math.PI * 2, s = F.rand(.2, 2.2); blobs.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: F.rand(4, 14), life: F.rand(120, 320), col: [r, g, b], sw: F.rand(-.02, .02) }); } };
  let dragging = false, lastD = 0;
  c.cv.onpointerdown = e => { dragging = true; const p = c.pos(e); drop(p.x, p.y); };
  c.cv.onpointermove = e => { if (dragging && performance.now() - lastD > 120) { lastD = performance.now(); const p = c.pos(e); drop(p.x, p.y); } };
  c.cv.onpointerup = c.cv.onpointerleave = () => dragging = false;
  const loop = () => {
    const { ctx, W, H } = c; if (W) {
      ctx.globalCompositeOperation = 'multiply';
      blobs.forEach(b => { const ang = Math.atan2(b.vy, b.vx) + b.sw; const sp = Math.hypot(b.vx, b.vy) * .985; b.vx = Math.cos(ang) * sp; b.vy = Math.sin(ang) * sp; b.x += b.vx; b.y += b.vy; b.life--; b.r *= 1.004;
        const al = Math.max(0, Math.min(.05, b.life / 4000)); ctx.fillStyle = `rgba(${b.col[0]},${b.col[1]},${b.col[2]},${al})`; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill(); });
      ctx.globalCompositeOperation = 'source-over'; blobs = blobs.filter(b => b.life > 0);
    }
    requestAnimationFrame(loop);
  };
  const sw = h('div.row', { style: { gap: '6px' } }, inks.map((k, i) => h('button', { type: 'button', onclick: e => { ki = i; [...sw.children].forEach((b, j) => b.style.outline = j === i ? '2px solid #1b1814' : ''); }, style: { width: '28px', height: '28px', borderRadius: '50%', border: 0, background: `rgb(${k})`, cursor: 'pointer', outline: i === 0 ? '2px solid #1b1814' : '', outlineOffset: '2px' } })));
  st.append(h('div.row.c', { style: { position: 'absolute', bottom: '14px', left: 0, right: 0 } }, sw, F.btn(L('Fresh water', 'Temiz su'), clear, '.sm')));
  loop();
}, () => [[L('Watch it spread', 'Yayılışını izle'), L('Tap once and wait. The slower you go, the more beautiful it gets.', 'Bir kez dokun ve bekle. Ne kadar yavaş gidersen o kadar güzelleşir.')]]);
})();
