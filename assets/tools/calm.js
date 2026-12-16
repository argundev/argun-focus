(() => {
const { h, L } = F;

/* ---------- Breathe ---------- */
F.tool('breathe', (st) => {
  const P = {
    box: { n: L('Box', 'Kutu'), s: [[L('Breathe in', 'Nefes al'), 4, 1], [L('Hold', 'Tut'), 4, 1], [L('Breathe out', 'Nefes ver'), 4, 0], [L('Hold', 'Tut'), 4, 0]] },
    '478': { n: '4-7-8', s: [[L('Breathe in', 'Nefes al'), 4, 1], [L('Hold', 'Tut'), 7, 1], [L('Breathe out', 'Nefes ver'), 8, 0]] },
    coh: { n: L('Coherent', 'Uyumlu'), s: [[L('Breathe in', 'Nefes al'), 5.5, 1], [L('Breathe out', 'Nefes ver'), 5.5, 0]] },
    calm: { n: L('Calm 4-6', 'Sakin 4-6'), s: [[L('Breathe in', 'Nefes al'), 4, 1], [L('Breathe out', 'Nefes ver'), 6, 0]] }
  };
  let pat = F.store.get('breathe', 'box'), run = false, i = 0, t0 = 0, raf, cycles = 0, sound = true;
  const orb = h('div', { style: { width: '100%', height: '100%', borderRadius: '50%', background: 'radial-gradient(circle at 40% 35%, color-mix(in srgb,var(--acc) 70%,#fff), var(--acc))', transform: 'scale(.35)', boxShadow: '0 0 80px var(--acc-soft)' } });
  const lab = h('div.mid', { style: { position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: 'var(--fg)', textAlign: 'center' } }, L('Ready', 'Hazır'));
  const sec = h('div.lbl', { style: { minHeight: '1em' } }, '');
  const box = h('div', { style: { position: 'relative', width: 'min(340px,72vw)', height: 'min(340px,72vw)' } }, h('div', { style: { position: 'absolute', inset: 0, borderRadius: '50%', border: '1px dashed var(--line2)' } }), orb, lab);
  const btn = h('button.btn.pri.lg', { type: 'button' }, L('Begin', 'Başla'));
  const cnt = h('div.note', '');
  const seg = F.seg(Object.entries(P).map(([k, v]) => [k, v.n]), pat, v => { pat = v; F.store.set('breathe', v); if (run) { i = 0; t0 = performance.now(); } });
  const ease = x => .5 - Math.cos(Math.PI * x) / 2;
  const loop = now => {
    const steps = P[pat].s, [name, dur, full] = steps[i];
    let e = (now - t0) / 1000;
    if (e >= dur) { i = (i + 1) % steps.length; t0 = now; e = 0; if (i === 0) { cycles++; cnt.textContent = L('Cycles: ', 'Döngü: ') + cycles; } if (sound) F.tone(steps[i][2] ? 392 : 294, 1.4, .07); }
    const [n2, d2, f2] = P[pat].s[i], prev = P[pat].s[(i - 1 + P[pat].s.length) % P[pat].s.length][2];
    const p = Math.min(1, e / d2), from = prev ? 1 : .35, to = f2 ? 1 : .35;
    const sc = n2 === L('Hold', 'Tut') ? (f2 ? 1 : .35) : from + (to - from) * ease(p);
    orb.style.transform = 'scale(' + sc + ')';
    lab.textContent = n2; sec.textContent = Math.ceil(d2 - e) + 's';
    raf = requestAnimationFrame(loop);
  };
  btn.onclick = () => {
    run = !run;
    if (run) { F.ac(); i = 0; t0 = performance.now(); if (sound) F.tone(392, 1.4, .07); raf = requestAnimationFrame(loop); btn.textContent = L('Stop', 'Durdur'); }
    else { cancelAnimationFrame(raf); orb.style.transform = 'scale(.35)'; lab.textContent = L('Ready', 'Hazır'); sec.textContent = ''; btn.textContent = L('Begin', 'Başla'); }
  };
  orb.style.transition = 'none';
  const snd = h('label.chk', h('input', { type: 'checkbox', checked: true, onchange: e => sound = e.target.checked }), L('Soft tones', 'Yumuşak sesler'));
  st.append(seg, box, sec, h('div.row.c', btn, snd), cnt);
}, () => [[L('Box', 'Kutu'), L('Used by pilots and athletes to stay calm under pressure. Equal in, hold, out, hold.', 'Pilotlar ve sporcular baskı altında sakin kalmak için kullanır. Eşit al, tut, ver, tut.')],
  [L('4-7-8 & coherent', '4-7-8 ve uyumlu'), L('Long exhales slow the heart. Coherent breathing (about 5.5 breaths a minute) steadies it.', 'Uzun nefes verme kalbi yavaşlatır. Uyumlu nefes (dakikada yaklaşık 5,5 nefes) onu dengeler.')]]);

/* ---------- Candle Gaze ---------- */
F.tool('candle', (st) => {
  st.classList.add('flush');
  st.style.background = '#070605';
  const cv = h('canvas.cv');
  const ctx = cv.getContext('2d');
  let dur = 180, left = 0, endAt = 0, run = false;
  const info = h('div', { style: { position: 'absolute', bottom: '22px', left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', color: '#d8cfbf' } });
  const time = h('div.lbl', { style: { color: '#8a8070' } }, L('Choose a length, then gaze', 'Bir süre seç, sonra bak'));
  const seg = F.seg([[60, '1m'], [180, '3m'], [300, '5m'], [600, '10m']], dur, v => dur = +v);
  seg.style.background = 'transparent'; seg.style.borderColor = '#2a2520';
  const btn = h('button.btn.sm', { type: 'button', style: { background: 'transparent', color: '#d8cfbf', borderColor: '#3a332b' } }, L('Start', 'Başla'));
  btn.onclick = () => { run = !run; if (run) { endAt = Date.now() + dur * 1000; F.wake(true); btn.textContent = L('Stop', 'Durdur'); info.style.opacity = .25; } else { F.wake(false); btn.textContent = L('Start', 'Başla'); info.style.opacity = 1; } };
  info.style.transition = 'opacity 1s';
  info.onmouseenter = () => info.style.opacity = 1;
  info.append(time, h('div.row.c', seg, btn));
  st.append(cv, info);
  const size = () => { const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1; cv.width = r.width * d; cv.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
  size(); addEventListener('resize', size);
  let f = 0;
  const loop = () => {
    f += 1;
    const W = cv.width / devicePixelRatio, H = cv.height / devicePixelRatio, cx = W / 2, base = H * .55;
    ctx.fillStyle = '#070605'; ctx.fillRect(0, 0, W, H);
    const flick = Math.sin(f * .07) * .5 + Math.sin(f * .19) * .3 + Math.sin(f * .041) * .6;
    // glow
    const g = ctx.createRadialGradient(cx, base - 40, 4, cx, base - 40, 240 + flick * 6);
    g.addColorStop(0, 'rgba(255,170,80,.22)'); g.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // candle body
    ctx.fillStyle = '#e9e0cf'; ctx.fillRect(cx - 18, base + 6, 36, H);
    const cg = ctx.createLinearGradient(cx - 18, 0, cx + 18, 0); cg.addColorStop(0, 'rgba(0,0,0,.35)'); cg.addColorStop(.5, 'rgba(0,0,0,0)'); cg.addColorStop(1, 'rgba(0,0,0,.45)');
    ctx.fillStyle = cg; ctx.fillRect(cx - 18, base + 6, 36, H);
    ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, base + 8); ctx.lineTo(cx + flick * .6, base - 4); ctx.stroke();
    // flame
    const sway = flick * 2.2, fh = 62 + flick * 3;
    const fl = (w, hh, col) => { ctx.beginPath(); ctx.moveTo(cx, base + 2); ctx.bezierCurveTo(cx - w, base - hh * .25, cx - w * .55 + sway * .5, base - hh * .7, cx + sway, base - hh); ctx.bezierCurveTo(cx + w * .55 + sway * .5, base - hh * .7, cx + w, base - hh * .25, cx, base + 2); ctx.fillStyle = col; ctx.fill(); };
    fl(16, fh, 'rgba(255,140,40,.55)'); fl(11, fh * .86, 'rgba(255,190,90,.9)'); fl(6, fh * .55, 'rgba(255,248,220,.95)');
    ctx.fillStyle = 'rgba(80,120,255,.35)'; ctx.beginPath(); ctx.ellipse(cx, base - 2, 4, 6, 0, 0, 7); ctx.fill();
    if (run) { left = Math.max(0, (endAt - Date.now()) / 1000); time.textContent = F.fmt(left); if (left <= 0) { run = false; F.wake(false); F.tone(432, 3, .08); btn.textContent = L('Start', 'Başla'); info.style.opacity = 1; time.textContent = L('Close your eyes. Watch the afterimage.', 'Gözlerini kapat. Ardıl görüntüyü izle.'); } }
    requestAnimationFrame(loop);
  };
  loop();
}, () => [[L('How', 'Nasıl'), L('Sit at arm’s length, eyes level with the flame. Gaze softly, blink as little as is comfortable.', 'Kol mesafesinde otur, gözlerin alev hizasında. Yumuşakça bak, rahat olduğu kadar az göz kırp.')],
  [L('After', 'Sonra'), L('When time is up, close your eyes and hold the afterimage for as long as it lasts.', 'Süre dolunca gözlerini kapat ve ardıl görüntüyü sürdüğü kadar tut.')]]);

/* ---------- Focus Noise ---------- */
F.tool('noise', (st) => {
  const ch = [['white', L('White', 'Beyaz')], ['pink', L('Pink', 'Pembe')], ['brown', L('Brown', 'Kahverengi')], ['rain', L('Rain', 'Yağmur')], ['hum', L('Deep hum', 'Derin uğultu')]];
  const vol = F.store.get('noise', { white: 0, pink: .4, brown: .5, rain: 0, hum: 0, master: .7 });
  let a, master, nodes = {}, on = false, stopAt = 0, iv;
  const mkBuf = type => {
    const len = a.sampleRate * 8, b = a.createBuffer(2, len, a.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c); let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        if (type === 'white') d[i] = w * .35;
        else if (type === 'pink' || type === 'rain') { b0 = .99886 * b0 + w * .0555179; b1 = .99332 * b1 + w * .0750759; b2 = .969 * b2 + w * .153852; b3 = .8665 * b3 + w * .3104856; b4 = .55 * b4 + w * .5329522; b5 = -.7616 * b5 - w * .016898; d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * .5362) * .11; b6 = w * .115926; }
        else { last = (last + .02 * w) / 1.02; d[i] = last * 3.2; }
      }
      // cross-fade the loop seam
      const fade = a.sampleRate * .05 | 0; for (let i = 0; i < fade; i++) { const k = i / fade; d[i] = d[i] * k + d[len - fade + i] * (1 - k); }
    }
    return b;
  };
  const build = () => {
    a = F.ac(); master = a.createGain(); master.gain.value = vol.master; master.connect(a.destination);
    ['white', 'pink', 'brown', 'rain'].forEach(k => {
      const s = a.createBufferSource(); s.buffer = mkBuf(k === 'rain' ? 'pink' : k); s.loop = true;
      const g = a.createGain(); g.gain.value = 0;
      let last = s;
      if (k === 'rain') {
        const hp = a.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900;
        const pk = a.createBiquadFilter(); pk.type = 'peaking'; pk.frequency.value = 3500; pk.gain.value = 6;
        const lfo = a.createOscillator(), lg = a.createGain(); lfo.frequency.value = .13; lg.gain.value = .25; lfo.connect(lg).connect(g.gain); lfo.start();
        s.connect(hp).connect(pk); last = pk;
      }
      if (k === 'brown') { const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 600; s.connect(lp); last = lp; }
      last.connect(g).connect(master); s.start(); nodes[k] = g;
    });
    const hg = a.createGain(); hg.gain.value = 0; hg.connect(master);
    [55, 82.5, 110.3].forEach((f, i) => { const o = a.createOscillator(), og = a.createGain(); o.frequency.value = f; og.gain.value = [.5, .22, .12][i]; o.connect(og).connect(hg); o.start(); });
    nodes.hum = hg;
  };
  const apply = () => { if (!a) return; const t = a.currentTime; for (const k in nodes) nodes[k].gain.setTargetAtTime(on ? vol[k] * (k === 'hum' ? .5 : 1) : 0, t, .25); master.gain.setTargetAtTime(vol.master, t, .1); };
  const bars = {};
  const sliders = h('div.col', { style: { width: '100%', maxWidth: '520px', gap: '16px' } },
    ch.concat([['master', L('Volume', 'Ses')]]).map(([k, n]) => {
      const r = h('input', { type: 'range', min: 0, max: 1, step: .01, value: vol[k] });
      r.oninput = () => { vol[k] = +r.value; F.store.set('noise', vol); apply(); };
      return h('div', { style: { display: 'grid', gridTemplateColumns: '120px 1fr', alignItems: 'center', gap: '14px' } }, h('span.lbl', n), r);
    }));
  const viz = h('div.row.c', { style: { gap: '5px', height: '80px', alignItems: 'center' } });
  for (let i = 0; i < 32; i++) viz.append(h('span', { style: { width: '4px', borderRadius: '4px', background: 'var(--acc)', height: '4px', transition: 'height .2s' } }));
  const btn = h('button.btn.pri.lg', { type: 'button' }, '▶ ' + L('Play', 'Çal'));
  const tm = F.seg([[0, L('No timer', 'Süresiz')], [15, '15m'], [30, '30m'], [60, '60m']], 0, v => { stopAt = +v ? Date.now() + v * 6e4 : 0; });
  btn.onclick = () => {
    if (!a) build(); on = !on; apply(); F.wake(on);
    btn.textContent = on ? '■ ' + L('Stop', 'Durdur') : '▶ ' + L('Play', 'Çal');
  };
  iv = setInterval(() => {
    const lvl = (vol.white + vol.pink + vol.brown + vol.rain + vol.hum) / 3 * vol.master;
    [...viz.children].forEach((b, i) => b.style.height = on ? (4 + Math.random() * 70 * Math.min(1, lvl) * (0.4 + .6 * Math.sin(i / 31 * Math.PI))) + 'px' : '4px');
    if (on && stopAt && Date.now() > stopAt) { stopAt = 0; tm.set(0); btn.click(); }
  }, 180);
  st.append(viz, btn, sliders, tm);
}, () => [[L('Which colour?', 'Hangi renk?'), L('White is bright and hissy, pink is balanced like steady rain, brown is deep like a distant waterfall. Most people focus best with brown.', 'Beyaz parlak ve tıslamalıdır, pembe sabit yağmur gibi dengeli, kahverengi uzak bir şelale gibi derindir. Çoğu kişi en iyi kahverengiyle odaklanır.')],
  [L('Generated live', 'Canlı üretilir'), L('There are no audio files. Everything is synthesised in your browser with Web Audio.', 'Hiç ses dosyası yok. Her şey tarayıcında Web Audio ile sentezlenir.')]]);

/* ---------- Let It Go ---------- */
F.tool('let-go', (st) => {
  st.style.minHeight = '560px'; st.style.justifyContent = 'flex-end';
  let n = F.store.get('letgo', 0);
  const sky = h('div', { style: { position: 'absolute', inset: 0, pointerEvents: 'none' } });
  const cnt = h('div.note', '');
  const upd = () => cnt.textContent = n ? L(n + ' thoughts released so far.', 'Şu ana kadar ' + n + ' düşünce bırakıldı.') : L('Nothing released yet.', 'Henüz bir şey bırakılmadı.');
  const inp = h('input.inp', { placeholder: L('What’s on your mind? Press Enter to let it go.', 'Aklında ne var? Bırakmak için Enter’a bas.'), maxlength: 120, style: { textAlign: 'center', fontSize: '18px' } });
  const intro = h('div.mid', { style: { position: 'absolute', top: '40%', left: 0, right: 0, textAlign: 'center', color: 'var(--dim)', fontStyle: 'italic' } }, L('Notice it. Name it. Release it.', 'Fark et. Adlandır. Bırak.'));
  const release = txt => {
    intro.style.opacity = 0; intro.style.transition = 'opacity 1s';
    const r = st.getBoundingClientRect(), x = 15 + Math.random() * 70, dur = 9000 + Math.random() * 5000;
    const b = h('div', { style: { position: 'absolute', left: x + '%', bottom: '90px', transform: 'translateX(-50%)', padding: '14px 20px', borderRadius: '999px', border: '1px solid var(--line2)', background: 'color-mix(in srgb,var(--card) 70%,transparent)', fontFamily: 'var(--serif)', fontSize: '18px', whiteSpace: 'nowrap', maxWidth: '80%', overflow: 'hidden', textOverflow: 'ellipsis', pointerEvents: 'auto', cursor: 'pointer' } }, txt);
    sky.append(b);
    const sway = (Math.random() - .5) * 120;
    const an = b.animate([
      { transform: 'translate(-50%,0) scale(1)', opacity: 1, filter: 'blur(0)' },
      { transform: `translate(calc(-50% + ${sway * .6}px),-${r.height * .45}px) scale(.85)`, opacity: .8, offset: .5 },
      { transform: `translate(calc(-50% + ${sway}px),-${r.height * .95}px) scale(.5)`, opacity: 0, filter: 'blur(6px)' }], { duration: dur, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' });
    an.onfinish = () => b.remove();
    b.onclick = () => { an.cancel(); F.tone(880, .3, .08); b.animate([{ opacity: 1, transform: getComputedStyle(b).transform + ' scale(1)' }, { opacity: 0, transform: getComputedStyle(b).transform + ' scale(1.6)' }], { duration: 300 }).onfinish = () => b.remove(); };
    F.tone(523 + Math.random() * 200, 2.5, .05);
    n++; F.store.set('letgo', n); upd();
  };
  inp.onkeydown = e => { if (e.key === 'Enter' && inp.value.trim()) { release(inp.value.trim()); inp.value = ''; } };
  st.append(sky, intro, h('div.w100', { style: { position: 'relative' } }, inp), cnt);
  upd(); setTimeout(() => inp.focus(), 60);
}, () => [[L('Why it helps', 'Neden yardımcı olur'), L('Intrusive thoughts get louder when you fight them. Naming one and watching it leave is a small act of acceptance.', 'İstenmeyen düşünceler onlarla savaştıkça güçlenir. Birini adlandırıp gidişini izlemek küçük bir kabullenme eylemidir.')],
  [L('Private', 'Gizli'), L('Nothing you type is stored. Only the count.', 'Yazdığın hiçbir şey saklanmaz. Sadece sayı.')]]);

/* ---------- Zen Garden ---------- */
F.tool('zen-garden', (st) => {
  st.classList.add('flush');
  const cv = h('canvas.cv', { style: { cursor: 'crosshair' } });
  const ctx = cv.getContext('2d');
  let tines = 5, gap = 7, stones = F.store.get('zen', []), last = null, mode = 'rake';
  const bar = h('div.row.c', { style: { position: 'absolute', bottom: '16px', left: 0, right: 0 } },
    F.seg([['rake', L('Rake', 'Tırmık')], ['stone', L('Stone', 'Taş')]], mode, v => mode = v),
    F.seg([[3, 'III'], [5, 'IIIII'], [8, '||||||||']], tines, v => tines = +v),
    h('button.btn.sm', { type: 'button', onclick: () => { stones = []; F.store.set('zen', stones); paint(); } }, L('Smooth', 'Düzle')));
  st.append(cv, bar);
  const sand = () => F.theme === 'dark' ? ['#2a261f', '#1d1a15', '#3a342b'] : ['#e8dfcc', '#cfc3a9', '#f7f1e3'];
  const paint = () => {
    const W = cv.width / devicePixelRatio, H = cv.height / devicePixelRatio, [base, sh, hi] = sand();
    ctx.fillStyle = base; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < W * H / 60; i++) { ctx.fillStyle = Math.random() < .5 ? sh : hi; ctx.globalAlpha = .25; ctx.fillRect(Math.random() * W, Math.random() * H, 1, 1); }
    ctx.globalAlpha = 1;
    // default horizontal combing
    for (let y = 10; y < H; y += gap) { ctx.strokeStyle = sh; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); ctx.strokeStyle = hi; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(0, y + 1.6); ctx.lineTo(W, y + 1.6); ctx.stroke(); }
    stones.forEach(drawStone);
  };
  const drawStone = s => {
    const [base, sh, hi] = sand();
    for (let r = s.r + 6 + gap * 4; r > s.r + 4; r -= gap) { ctx.fillStyle = base; ctx.beginPath(); ctx.ellipse(s.x, s.y, r * 1.15, r, 0, 0, 7); ctx.fill(); ctx.strokeStyle = sh; ctx.lineWidth = 1.6; ctx.stroke(); ctx.strokeStyle = hi; ctx.lineWidth = .8; ctx.beginPath(); ctx.ellipse(s.x, s.y, r * 1.15 - 1.6, r - 1.6, 0, 0, 7); ctx.stroke(); }
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(s.x + 4, s.y + 6, s.r * 1.15, s.r * .9, 0, 0, 7); ctx.fill();
    const g = ctx.createRadialGradient(s.x - s.r * .4, s.y - s.r * .5, 2, s.x, s.y, s.r * 1.2);
    g.addColorStop(0, '#8b857b'); g.addColorStop(1, '#3d3933');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(s.x, s.y, s.r * 1.15, s.r * .9, s.a, 0, 7); ctx.fill();
  };
  const rake = (a, b) => {
    const [base, sh, hi] = sand(), dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
    if (len < 1) return;
    const nx = -dy / len, ny = dx / len, w = (tines - 1) * gap / 2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = base; ctx.lineWidth = tines * gap + 4; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    for (let i = 0; i < tines; i++) {
      const o = -w + i * gap;
      ctx.strokeStyle = sh; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(a.x + nx * o, a.y + ny * o); ctx.lineTo(b.x + nx * o, b.y + ny * o); ctx.stroke();
      ctx.strokeStyle = hi; ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(a.x + nx * (o + 1.8), a.y + ny * (o + 1.8)); ctx.lineTo(b.x + nx * (o + 1.8), b.y + ny * (o + 1.8)); ctx.stroke();
    }
    stones.forEach(s => { if (Math.hypot(s.x - b.x, s.y - b.y) < s.r + w + 40) drawStone(s); });
  };
  const pos = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  let lastSound = 0;
  cv.onpointerdown = e => {
    const p = pos(e);
    if (mode === 'stone') { const s = { x: p.x, y: p.y, r: 14 + Math.random() * 18, a: Math.random() }; stones.push(s); F.store.set('zen', stones); drawStone(s); F.tone(140, .25, .12, 'triangle'); return; }
    last = p; cv.setPointerCapture(e.pointerId);
  };
  cv.onpointermove = e => {
    if (!last) return; const p = pos(e);
    const d = Math.hypot(p.x - last.x, p.y - last.y);
    if (d > 2) {
      // smooth: step along the segment
      const steps = Math.ceil(d / 3); let prev = last;
      for (let i = 1; i <= steps; i++) { const q = { x: last.x + (p.x - last.x) * i / steps, y: last.y + (p.y - last.y) * i / steps }; rake(prev, q); prev = q; }
      last = p;
    }
  };
  cv.onpointerup = cv.onpointercancel = () => last = null;
  const size = () => { const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1; cv.width = r.width * d; cv.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0); paint(); };
  addEventListener('themechange', paint);
  size(); addEventListener('resize', size);
}, () => [[L('Slow is the point', 'Yavaşlık asıl mesele'), L('Drag slowly in long curves around the stones. There is no goal and no score.', 'Taşların etrafında uzun kıvrımlarla yavaşça sürükle. Hedef yok, skor yok.')]]);

/* ---------- Count to Ten ---------- */
F.tool('count', (st) => {
  let n = 0, rounds = 0, lost = 0, t0 = 0, iv;
  const big = h('div.big', { style: { fontSize: 'clamp(120px,26vw,240px)', cursor: 'pointer', userSelect: 'none' } }, '·');
  const lab = h('div.lbl', L('Tap (or press space) on each exhale', 'Her nefes verişte dokun (ya da boşluk)'));
  const stats = h('div.stats');
  const time = h('span.mono.mut', '0:00');
  const draw = () => { stats.innerHTML = ''; [[rounds, L('rounds of ten', 'onluk tur')], [lost, L('times lost count', 'sayıyı kaçırma')]].forEach(([v, l]) => stats.append(h('div.stat', h('b', v), h('span', l)))); };
  const tap = () => {
    F.ac(); if (!t0) { t0 = Date.now(); iv = setInterval(() => time.textContent = F.fmt((Date.now() - t0) / 1000), 1000); }
    n++; if (n > 10) { n = 1; }
    big.textContent = n; big.animate([{ opacity: .3, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: 'ease-out' });
    F.tone(n === 10 ? 660 : 330 + n * 18, n === 10 ? 2 : .9, n === 10 ? .12 : .05);
    if (n === 10) { rounds++; draw(); }
  };
  const lose = () => { lost++; n = 0; big.textContent = '·'; F.tone(220, 1.2, .06); draw(); };
  big.onclick = tap;
  addEventListener('keydown', e => { if (e.code === 'Space' && e.target === document.body) { e.preventDefault(); tap(); } });
  st.append(lab, big, h('div.row.c', h('button.btn.pri.lg', { type: 'button', onclick: tap }, L('Exhale', 'Nefes ver')), h('button.btn.lg.ghost', { type: 'button', onclick: lose }, L('I lost count', 'Sayıyı kaçırdım'))), stats, time);
  draw();
}, () => [[L('The practice', 'Pratik'), L('An old Zen exercise. Count each out-breath up to ten, then begin again at one.', 'Eski bir Zen egzersizi. Her nefes verişini ona kadar say, sonra birden yeniden başla.')],
  [L('Losing count is the exercise', 'Kaçırmak egzersizin kendisi'), L('Noticing that you drifted is the moment of focus. Press the button without judgement.', 'Dağıldığını fark etmek odak anının kendisidir. Yargılamadan düğmeye bas.')]]);
})();
