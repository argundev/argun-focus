(() => {
const { h, L } = F;

/* guided step player shared by body-scan, grounding, stretch, sigh */
const guide = (st, steps, { per = 20, intro, outro, bowl = true, onDone } = {}) => {
  let i = -1, t, run = false;
  const lab = h('div.lbl', intro || ''), txt = h('div.mid', { style: { textAlign: 'center', maxWidth: '720px', minHeight: '2.2em', transition: 'opacity .6s' } }, '');
  const sub = h('div.note', { style: { minHeight: '1.4em' } }), bar = h('div.prog', h('i', { style: { width: '0' } }));
  const btn = F.btn(L('Begin', 'Başla'), () => { F.ac(); if (!run) { run = true; btn.textContent = L('Stop', 'Durdur'); next(); } else stop(); }, '.pri.lg');
  const stop = () => { run = false; t && t.pause(); i = -1; btn.textContent = L('Begin', 'Başla'); txt.textContent = ''; sub.textContent = ''; bar.firstChild.style.width = '0'; lab.textContent = intro || ''; };
  const next = () => {
    i++; if (i >= steps.length) { run = false; btn.textContent = L('Again', 'Tekrar'); i = -1; txt.textContent = outro || L('Done.', 'Bitti.'); sub.textContent = ''; bowl && F.bowl(196); onDone && onDone(); return; }
    const s = steps[i], d = s[2] || per; txt.style.opacity = 0;
    setTimeout(() => { txt.textContent = s[0]; sub.textContent = s[1] || ''; txt.style.opacity = 1; }, 300);
    lab.textContent = (i + 1) + ' / ' + steps.length; bowl ? F.bowl(i % 2 ? 262 : 220, .1, 4) : F.chime('soft');
    t = F.timer({ total: d, onTick: x => bar.firstChild.style.width = ((i + 1 - x / d) / steps.length * 100) + '%', onEnd: next }); t.start();
  };
  st.append(lab, txt, sub, h('div.w100', bar), h('div.row.c', btn, F.btn(L('Next', 'Sonraki') + ' →', () => { if (run) { t.pause(); next(); } }, '.ghost.lg')));
};

/* ---------- Body Scan ---------- */
F.tool('body-scan', (st) => {
  const P = [[L('Close your eyes', 'Gözlerini kapat'), L('Notice the weight of your body on the chair.', 'Bedeninin sandalyedeki ağırlığını fark et.')],
    [L('The top of your head', 'Başının tepesi'), L('Tingling, warmth, nothing at all — all fine.', 'Karıncalanma, sıcaklık, hiçbir şey — hepsi olur.')],
    [L('Forehead and eyes', 'Alın ve gözler'), L('Let the small muscles around your eyes soften.', 'Gözlerinin etrafındaki küçük kasların yumuşamasına izin ver.')],
    [L('Jaw', 'Çene'), L('Unclench. Let your teeth part slightly.', 'Gevşet. Dişlerinin hafifçe ayrılmasına izin ver.')],
    [L('Neck and shoulders', 'Boyun ve omuzlar'), L('Let your shoulders drop away from your ears.', 'Omuzlarının kulaklarından uzaklaşmasına izin ver.')],
    [L('Arms and hands', 'Kollar ve eller'), L('Feel each finger without moving it.', 'Hiçbir parmağı kıpırdatmadan her birini hisset.')],
    [L('Chest', 'Göğüs'), L('Notice the breath rising and falling on its own.', 'Nefesin kendiliğinden yükselip alçalmasını fark et.')],
    [L('Belly', 'Karın'), L('Let it be soft. No need to hold it in.', 'Yumuşak kalsın. İçeri çekmene gerek yok.')],
    [L('Lower back and hips', 'Bel ve kalçalar'), L('Breathe into any tightness you find.', 'Bulduğun gerginliğe doğru nefes al.')],
    [L('Legs', 'Bacaklar'), L('Thighs, knees, calves. Heavy and supported.', 'Uyluklar, dizler, baldırlar. Ağır ve destekli.')],
    [L('Feet', 'Ayaklar'), L('The soles of your feet against the floor.', 'Ayak tabanlarının yere temas edişi.')],
    [L('The whole body', 'Tüm beden'), L('One field of sensation, breathing.', 'Nefes alan tek bir his alanı.')]];
  guide(st, P, { per: 20, intro: L('About 4 minutes', 'Yaklaşık 4 dakika'), outro: L('Open your eyes when you’re ready.', 'Hazır olduğunda gözlerini aç.'), onDone: () => F.logFocus(4) });
}, () => [[L('Why scan?', 'Neden tarama?'), L('Attention that wanders to the body instead of the inbox is attention coming home.', 'Gelen kutusu yerine bedene yönelen dikkat, eve dönen dikkattir.')]]);

/* ---------- 5-4-3-2-1 ---------- */
F.tool('grounding', (st) => {
  const S = [[5, L('things you can see', 'görebildiğin şey'), '👁'], [4, L('things you can hear', 'duyabildiğin şey'), '👂'], [3, L('things you can touch', 'dokunabildiğin şey'), '✋'], [2, L('things you can smell', 'koklayabildiğin şey'), '👃'], [1, L('thing you can taste', 'tadabildiğin şey'), '👅']];
  let si = 0, k = 0;
  const big = h('div.big', '5'), lab = h('div.mid', { style: { textAlign: 'center' } }), ic = h('div', { style: { fontSize: '44px' } });
  const dots = h('div.row.c');
  const inp = h('input.inp', { placeholder: L('Name it (optional) and press Enter', 'Adlandır (isteğe bağlı) ve Enter’a bas'), style: { textAlign: 'center' } });
  const list = h('div.note');
  const draw = () => {
    if (si >= S.length) { big.textContent = '✓'; ic.textContent = '🌿'; lab.textContent = L('You’re here. Right here.', 'Buradasın. Tam burada.'); dots.innerHTML = ''; inp.classList.add('hide'); btn.textContent = L('Again', 'Tekrar'); return; }
    const [n, t, e] = S[si]; big.textContent = n - k; ic.textContent = e; lab.textContent = (n - k) + ' ' + t;
    dots.innerHTML = ''; for (let i = 0; i < n; i++) dots.append(h('span', { style: { width: '12px', height: '12px', borderRadius: '50%', background: i < k ? 'var(--acc)' : 'var(--line2)' } }));
  };
  const step = () => { if (si >= S.length) { si = 0; k = 0; list.textContent = ''; inp.classList.remove('hide'); btn.textContent = L('Got one', 'Bir tane buldum'); draw(); return; }
    F.ac(); F.tone(440 + si * 60 + k * 20, .6, .06); if (inp.value.trim()) list.textContent += (list.textContent ? ' · ' : '') + inp.value.trim(); inp.value = '';
    k++; if (k >= S[si][0]) { si++; k = 0; } draw(); };
  const btn = F.btn(L('Got one', 'Bir tane buldum'), step, '.pri.lg');
  inp.onkeydown = e => { if (e.key === 'Enter') step(); };
  st.append(ic, big, lab, dots, h('div.w100', inp), btn, list); draw();
}, () => [[L('When to use it', 'Ne zaman kullanılır'), L('When your mind is racing or spiralling. The senses only work in the present.', 'Zihnin hızlandığında ya da sarmala girdiğinde. Duyular sadece şimdide çalışır.')]]);

/* ---------- Lava Lamp ---------- */
F.tool('lava', (st) => {
  st.classList.add('flush'); st.style.background = '#0b0706';
  const c = F.canvas(st);
  const hues = [[255, 110, 50], [255, 60, 110], [120, 90, 255], [40, 200, 170]];
  let hi = 0;
  const blobs = [...Array(9)].map(() => ({ x: Math.random(), y: Math.random(), r: F.rand(.07, .14), vy: F.rand(-.0009, .0009) || .0004, ph: Math.random() * 7 }));
  const off = document.createElement('canvas'), oc = off.getContext('2d');
  const loop = () => {
    const { ctx, W, H } = c; if (W) {
      const s = 4, w = W / s | 0, hh = H / s | 0; off.width = w; off.height = hh;
      const img = oc.createImageData(w, hh), d = img.data, [R, G, B] = hues[hi];
      blobs.forEach(b => { b.y += b.vy; b.x += Math.sin(b.ph += .004) * .0006; if (b.y < -.1 || b.y > 1.1) b.vy *= -1; });
      const m = Math.min(W, H);
      for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) {
        let f = 0; for (const b of blobs) { const dx = x * s - b.x * W, dy = y * s - b.y * H; f += (b.r * m) ** 2 / (dx * dx + dy * dy + 1); }
        const i = (y * w + x) * 4, v = Math.min(1, Math.max(0, (f - .9) * 3)), glow = Math.min(1, f * .25);
        d[i] = R * v + 30 * glow; d[i + 1] = G * v * (.7 + .3 * (1 - y / hh)) + 10 * glow; d[i + 2] = B * v + 8 * glow; d[i + 3] = 255;
      }
      oc.putImageData(img, 0, 0); ctx.imageSmoothingEnabled = true; ctx.filter = 'blur(2px)'; ctx.drawImage(off, 0, 0, W, H); ctx.filter = 'none';
    }
    requestAnimationFrame(loop);
  };
  c.cv.onclick = () => { hi = (hi + 1) % hues.length; };
  st.append(h('div.note', { style: { position: 'absolute', bottom: '14px', left: 0, right: 0, margin: 'auto', color: '#8a7d70' } }, L('Tap to change colour', 'Rengi değiştirmek için dokun')));
  loop();
}, () => [[L('Soft fascination', 'Yumuşak hayranlık'), L('Slow, unpredictable motion holds attention without effort — a form of rest for the part of you that concentrates.', 'Yavaş, öngörülemeyen hareket dikkati çaba harcamadan tutar — odaklanan yanın için bir tür dinlenme.')]]);

/* ---------- Night Sky ---------- */
F.tool('stars', (st) => {
  st.classList.add('flush'); st.style.background = '#05060b';
  const c = F.canvas(st);
  let stars = [], shoot = null, t = 0;
  const seed = () => { stars = [...Array(Math.round(c.W * c.H / 1800))].map(() => ({ x: Math.random(), y: Math.random(), z: Math.random(), tw: Math.random() * 7 })); };
  const loop = () => {
    const { ctx, W, H } = c; if (W) {
      if (!stars.length) seed(); t++;
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#05060b'); g.addColorStop(1, '#141527'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      stars.forEach(s => { s.x -= .00002 * (s.z + .2); if (s.x < 0) s.x += 1; const a = .35 + .65 * s.z * (.6 + .4 * Math.sin(t * .03 + s.tw)); ctx.fillStyle = `rgba(235,230,255,${a})`; ctx.fillRect(s.x * W, s.y * H, s.z * 1.8 + .4, s.z * 1.8 + .4); });
      if (!shoot && Math.random() < .003) shoot = { x: Math.random() * W, y: Math.random() * H * .5, l: 0 };
      if (shoot) { shoot.l += 1; const p = shoot.l / 40; ctx.strokeStyle = `rgba(255,240,220,${1 - p})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(shoot.x + shoot.l * 9, shoot.y + shoot.l * 4); ctx.lineTo(shoot.x + shoot.l * 9 - 60, shoot.y + shoot.l * 4 - 27); ctx.stroke(); if (p >= 1) shoot = null; }
      ctx.fillStyle = '#05060b'; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, H - 30 - Math.sin(x * .006) * 18 - Math.sin(x * .021) * 8); ctx.lineTo(W, H); ctx.fill();
    }
    requestAnimationFrame(loop);
  };
  addEventListener('resize', () => { stars = []; });
  loop();
}, () => [[L('Perspective', 'Perspektif'), L('Whatever was urgent five minutes ago is very small from here.', 'Beş dakika önce acil olan her şey buradan çok küçük görünüyor.')]]);

/* ---------- Ripples ---------- */
F.tool('ripples', (st) => {
  st.classList.add('flush'); st.style.background = 'var(--bg2)';
  const c = F.canvas(st); c.cv.style.cursor = 'pointer';
  const scale = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3];
  let rs = [];
  const add = (x, y) => { rs.push({ x, y, r: 0, a: 1 }); const k = Math.min(scale.length - 1, Math.floor((1 - y / c.H) * scale.length)); F.tone(scale[k], 2.4, .08); };
  let drag = false, last = 0;
  c.cv.onpointerdown = e => { F.ac(); drag = true; const p = c.pos(e); add(p.x, p.y); };
  c.cv.onpointermove = e => { if (drag && performance.now() - last > 140) { last = performance.now(); const p = c.pos(e); add(p.x, p.y); } };
  c.cv.onpointerup = c.cv.onpointerleave = () => drag = false;
  const loop = () => {
    const { ctx, W, H } = c; if (W) {
      ctx.fillStyle = F.css('--bg2'); ctx.fillRect(0, 0, W, H);
      if (Math.random() < .006) rs.push({ x: Math.random() * W, y: Math.random() * H, r: 0, a: .5 });
      rs.forEach(r => { r.r += 1.2; r.a -= .005; for (let k = 0; k < 3; k++) { const rr = r.r - k * 14; if (rr <= 0) continue; ctx.strokeStyle = F.css('--acc'); ctx.globalAlpha = Math.max(0, r.a * (1 - k * .3)); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(r.x, r.y, rr, rr * .55, 0, 0, 7); ctx.stroke(); } });
      ctx.globalAlpha = 1; rs = rs.filter(r => r.a > 0);
    }
    requestAnimationFrame(loop);
  };
  st.append(h('div.note', { style: { position: 'absolute', bottom: '14px', left: 0, right: 0, margin: 'auto' } }, L('Tap or drag. Higher on the screen, higher the note.', 'Dokun ya da sürükle. Ekranda ne kadar yukarı, nota o kadar ince.')));
  loop();
}, () => [[L('No wrong notes', 'Yanlış nota yok'), L('Every note belongs to the same pentatonic scale, so anything you play sounds calm.', 'Her nota aynı pentatonik diziye ait, bu yüzden çaldığın her şey sakin duyulur.')]]);

/* ---------- Binaural Beats ---------- */
F.tool('binaural', (st) => {
  const P = [['delta', 2, L('Delta · deep rest', 'Delta · derin dinlenme')], ['theta', 6, L('Theta · meditation', 'Teta · meditasyon')], ['alpha', 10, L('Alpha · relaxed focus', 'Alfa · rahat odak')], ['beta', 16, L('Beta · active thinking', 'Beta · aktif düşünme')], ['gamma', 40, L('Gamma · high focus', 'Gama · yüksek odak')]];
  let sel = 'alpha', base = 200, vol = .3, nodes = null;
  const info = h('div.mid', { style: { textAlign: 'center' } }), hz = h('div.lbl');
  const orb = h('div', { style: { width: '140px', height: '140px', borderRadius: '50%', background: 'radial-gradient(circle,var(--acc),transparent 70%)', opacity: .3 } });
  let raf;
  const pulse = () => { const b = P.find(p => p[0] === sel)[1]; const ph = (performance.now() / 1000 * Math.min(b, 12)) % 1; orb.style.opacity = nodes ? .25 + .5 * (.5 + .5 * Math.cos(ph * Math.PI * 2)) : .2; raf = requestAnimationFrame(pulse); };
  const upd = () => { const b = P.find(p => p[0] === sel); info.textContent = b[2]; hz.textContent = base + ' Hz · ' + (base + b[1]) + ' Hz → ' + b[1] + ' Hz ' + L('beat', 'ritim'); if (nodes) { const t = nodes.a.currentTime; nodes.l.frequency.setTargetAtTime(base, t, .3); nodes.r.frequency.setTargetAtTime(base + b[1], t, .3); nodes.g.gain.setTargetAtTime(vol, t, .1); } };
  const btn = F.btn('▶ ' + L('Play', 'Çal'), () => {
    if (nodes) { const n = nodes; n.g.gain.setTargetAtTime(0, n.a.currentTime, .3); setTimeout(() => { n.l.stop(); n.r.stop(); }, 1200); nodes = null; btn.textContent = '▶ ' + L('Play', 'Çal'); F.wake(false); return; }
    const a = F.ac(), g = a.createGain(), m = a.createChannelMerger(2); g.gain.value = 0; m.connect(g).connect(a.destination);
    const l = a.createOscillator(), r = a.createOscillator(); l.connect(m, 0, 0); r.connect(m, 0, 1); l.start(); r.start();
    nodes = { a, g, l, r }; upd(); g.gain.setTargetAtTime(vol, a.currentTime, .8); btn.textContent = '■ ' + L('Stop', 'Durdur'); F.wake(true);
  }, '.pri.lg');
  const bs = h('input', { type: 'range', min: 100, max: 400, step: 10, value: base }); bs.oninput = () => { base = +bs.value; upd(); };
  const vs = h('input', { type: 'range', min: 0, max: .8, step: .01, value: vol }); vs.oninput = () => { vol = +vs.value; upd(); };
  st.append(F.seg(P.map(p => [p[0], p[0][0].toUpperCase() + p[0].slice(1)]), sel, v => { sel = v; upd(); }), orb, info, hz, btn,
    h('div.col', { style: { width: '100%', maxWidth: '420px' } }, h('label.f', L('Carrier tone', 'Taşıyıcı ton'), bs), h('label.f', L('Volume', 'Ses'), vs)),
    h('div.note', '🎧 ' + L('Headphones required — each ear gets a different tone.', 'Kulaklık gerekli — her kulak farklı bir ton duyar.')));
  upd(); pulse();
}, () => [[L('What you hear', 'Ne duyarsın'), L('Your brain perceives the difference between the two tones as a slow beat. Whether it changes brainwaves is debated — many simply find it a pleasant, steady backdrop.', 'Beynin iki ton arasındaki farkı yavaş bir ritim olarak algılar. Beyin dalgalarını değiştirip değiştirmediği tartışmalıdır — çoğu kişi sadece hoş, sabit bir arka plan olarak bulur.')]]);

/* ---------- Physiological Sigh ---------- */
F.tool('sigh', (st) => {
  let n = 5, run = false, raf;
  const orb = h('div', { style: { width: 'min(260px,60vw)', aspectRatio: '1', borderRadius: '50%', border: '2px solid var(--acc)', background: 'var(--acc-soft)', transform: 'scale(.4)' } });
  const lab = h('div.mid'), cnt = h('div.lbl');
  const seq = [[L('Inhale', 'Nefes al'), 1.6, .4, .85], [L('Inhale again — top up', 'Tekrar al — tamamla'), .9, .85, 1], [L('Long exhale through the mouth', 'Ağızdan uzun nefes ver'), 6, 1, .4], [L('Rest', 'Dinlen'), 1.5, .4, .4]];
  const btn = F.btn(L('Begin', 'Başla'), async () => {
    F.ac(); if (run) { run = false; return; }
    run = true; btn.textContent = L('Stop', 'Durdur');
    for (let r = 1; r <= n && run; r++) {
      cnt.textContent = r + ' / ' + n;
      for (const [t, d, a, b] of seq) {
        if (!run) break; lab.textContent = t; F.tone(b > a ? 392 : 294, d * .8, .05);
        orb.animate([{ transform: `scale(${a})` }, { transform: `scale(${b})` }], { duration: d * 1000, easing: 'ease-in-out', fill: 'forwards' });
        await F.sleep(d * 1000);
      }
    }
    lab.textContent = run ? L('Notice how you feel.', 'Nasıl hissettiğini fark et.') : ''; run = false; btn.textContent = L('Begin', 'Başla'); cnt.textContent = '';
  }, '.pri.lg');
  st.append(F.seg([[3, '×3'], [5, '×5'], [10, '×10']], n, v => n = +v), orb, lab, cnt, btn);
}, () => [[L('Fast reset', 'Hızlı sıfırlama'), L('The second, short inhale re-opens the tiny air sacs in your lungs; the long exhale slows your heart. One to three sighs often do it.', 'İkinci kısa nefes ciğerlerdeki minik hava keseciklerini yeniden açar; uzun nefes verme kalbini yavaşlatır. Bir ila üç iç çekiş çoğu zaman yeter.')]]);

/* ---------- Singing Bowl ---------- */
F.tool('bowl', (st) => {
  const notes = [[147, 'D'], [196, 'G'], [220, 'A'], [262, 'C'], [330, 'E']];
  let f = 196, rubbing = false, rub = null, ang = 0, lastA = null;
  const bowl = h('div', { style: { width: 'min(320px,72vw)', aspectRatio: '1', borderRadius: '50%', background: 'radial-gradient(circle at 45% 40%, #d9b77a, #8a6a35 60%, #4a3618)', boxShadow: 'inset 0 0 40px rgba(0,0,0,.5), 0 20px 60px rgba(0,0,0,.35)', position: 'relative', cursor: 'pointer', touchAction: 'none' } },
    h('div', { style: { position: 'absolute', inset: '14%', borderRadius: '50%', background: 'radial-gradient(circle at 50% 40%, #3a2a12, #1d1408)', boxShadow: 'inset 0 6px 20px rgba(0,0,0,.6)' } }));
  const wave = h('div', { style: { position: 'absolute', inset: '-6px', borderRadius: '50%', border: '2px solid var(--acc)', opacity: 0, pointerEvents: 'none' } });
  bowl.append(wave);
  const strike = () => { F.bowl(f, .3, 9); wave.animate([{ opacity: .8, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.35)' }], { duration: 2500, easing: 'ease-out' }); bowl.animate([{ transform: 'scale(.98)' }, { transform: 'none' }], { duration: 300 }); };
  const startRub = () => { const a = F.ac(), o = a.createOscillator(), o2 = a.createOscillator(), g = a.createGain(); o.frequency.value = f; o2.frequency.value = f * 2.76; const g2 = a.createGain(); g2.gain.value = .3; o2.connect(g2).connect(g); o.connect(g); g.gain.value = 0; g.connect(a.destination); o.start(); o2.start(); rub = { o, o2, g, a }; };
  bowl.onpointerdown = e => { F.ac(); const r = bowl.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2; if (Math.hypot(dx, dy) > r.width * .36) { rubbing = true; lastA = Math.atan2(dy, dx); bowl.setPointerCapture(e.pointerId); if (!rub) startRub(); } else strike(); };
  bowl.onpointermove = e => { if (!rubbing || !rub) return; const r = bowl.getBoundingClientRect(), a = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); let d = a - lastA; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; lastA = a; ang = Math.min(1, ang + Math.abs(d) * .05); rub.g.gain.setTargetAtTime(ang * .25, rub.a.currentTime, .2); };
  bowl.onpointerup = bowl.onpointercancel = () => { rubbing = false; };
  setInterval(() => { if (rub) { ang *= .96; rub.g.gain.setTargetAtTime(ang * .25, rub.a.currentTime, .3); if (ang < .005 && !rubbing) { const r = rub; rub = null; setTimeout(() => { r.o.stop(); r.o2.stop(); }, 500); } } }, 100);
  st.append(bowl, F.seg(notes.map(([fr, n]) => [fr, n]), f, v => f = +v), h('div.note', L('Tap the centre to strike. Circle the rim slowly to make it sing.', 'Vurmak için ortaya dokun. Şarkı söyletmek için kenarında yavaşça dolaş.')));
}, () => [[L('Listen to the end', 'Sonuna kadar dinle'), L('Follow the sound until you can no longer tell if it’s there. That moment is pure attention.', 'Sesi artık orada olup olmadığını anlayamayana kadar takip et. O an saf dikkattir.')]]);

/* ---------- Aurora ---------- */
F.tool('aurora', (st) => {
  st.classList.add('flush'); st.style.background = '#03050a';
  const c = F.canvas(st);
  const pal = { aurora: [[60, 255, 170], [90, 120, 255], [200, 80, 255]], ember: [[255, 120, 40], [255, 60, 90], [255, 190, 90]], ocean: [[40, 140, 255], [40, 220, 220], [20, 60, 160]], dusk: [[255, 140, 180], [140, 100, 255], [255, 190, 120]] };
  let k = 'aurora', t = 0, speed = 1;
  const loop = () => {
    const { ctx, W, H } = c; if (W) {
      t += .003 * speed; ctx.fillStyle = 'rgba(3,5,10,.08)'; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      pal[k].forEach(([r, g, b], i) => {
        for (let j = 0; j < 3; j++) {
          const x = W * (.5 + .4 * Math.sin(t * (1 + i * .3) + j * 2 + i)), y = H * (.45 + .3 * Math.cos(t * (.7 + j * .2) + i * 1.7)), R = Math.max(W, H) * (.25 + .1 * Math.sin(t + j));
          const gr = ctx.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, `rgba(${r},${g},${b},.05)`); gr.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
        }
      });
      ctx.globalCompositeOperation = 'source-over';
    }
    requestAnimationFrame(loop);
  };
  const bar = h('div.row.c', { style: { position: 'absolute', bottom: '14px', left: 0, right: 0 } }, F.seg(Object.keys(pal).map(p => [p, p[0].toUpperCase() + p.slice(1)]), k, v => k = v), F.seg([[.5, '½×'], [1, '1×'], [3, '3×']], 1, v => speed = +v));
  st.append(bar); loop();
}, () => [[L('Use it as light', 'Işık olarak kullan'), L('Put it in focus mode, dim the room, and let the colours do the breathing.', 'Odak moduna al, odayı karart ve nefes almayı renklere bırak.')]]);

/* ---------- Rain on Glass ---------- */
F.tool('rain-window', (st) => {
  st.classList.add('flush'); st.style.background = '#0a0d12';
  const c = F.canvas(st, () => { drops = []; });
  let drops = [], snd = null;
  const loop = () => {
    const { ctx, W, H } = c; if (W) {
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0d1420'); g.addColorStop(1, '#1a2230'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      [[.2, .7, 60, '255,190,120'], [.7, .62, 40, '255,220,170'], [.85, .8, 30, '140,180,255'], [.4, .85, 50, '255,160,90']].forEach(([x, y, r, col]) => { const gr = ctx.createRadialGradient(x * W, y * H, 0, x * W, y * H, r * 3); gr.addColorStop(0, `rgba(${col},.35)`); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); });
      if (drops.length < W * H / 2500 && Math.random() < .6) drops.push({ x: Math.random() * W, y: Math.random() * H, r: F.rand(1, 3.5), v: 0, still: F.rand(30, 300) });
      drops.forEach(d => {
        if (d.still > 0) d.still--; else if (d.r > 2.2) { d.v = Math.min(4, d.v + .05); d.y += d.v; d.x += Math.sin(d.y * .05) * .3; }
        ctx.fillStyle = 'rgba(200,220,255,.18)'; ctx.beginPath(); ctx.ellipse(d.x, d.y, d.r, d.r * 1.25, 0, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(d.x - d.r * .3, d.y - d.r * .4, d.r * .3, 0, 7); ctx.fill();
        if (d.v > 0) { ctx.strokeStyle = 'rgba(200,220,255,.06)'; ctx.lineWidth = d.r; ctx.beginPath(); ctx.moveTo(d.x, d.y - 30); ctx.lineTo(d.x, d.y); ctx.stroke(); }
      });
      drops = drops.filter(d => d.y < H + 10);
    }
    requestAnimationFrame(loop);
  };
  const btn = F.btn('🔈 ' + L('Rain sound', 'Yağmur sesi'), () => {
    const a = F.ac();
    if (snd) { snd.g.gain.setTargetAtTime(0, a.currentTime, .4); const s = snd; setTimeout(() => s.s.stop(), 1500); snd = null; btn.textContent = '🔈 ' + L('Rain sound', 'Yağmur sesi'); return; }
    const len = a.sampleRate * 6, b = a.createBuffer(1, len, a.sampleRate), d = b.getChannelData(0); let p = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; p = .97 * p + .03 * w; d[i] = (w * .3 + p * 2) * (Math.random() < .0004 ? 3 : 1); }
    const s = a.createBufferSource(); s.buffer = b; s.loop = true; const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2400; const g = a.createGain(); g.gain.value = 0;
    s.connect(f).connect(g).connect(a.destination); s.start(); g.gain.setTargetAtTime(.35, a.currentTime, .8); snd = { s, g }; btn.textContent = '🔇 ' + L('Mute', 'Sustur');
  }, '.sm');
  btn.style.cssText += ';position:absolute;bottom:14px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,.4);color:#dfe6f0;border-color:#2a3444';
  st.append(btn); loop();
}, () => [[L('A window, not a feed', 'Akış değil, pencere'), L('Nothing here wants anything from you. That is the point.', 'Buradaki hiçbir şey senden bir şey istemiyor. Mesele de bu.')]]);

/* ---------- Desk Stretch ---------- */
F.tool('stretch', (st) => {
  const S = [[L('Neck tilt — right', 'Boyun eğme — sağ'), L('Ear towards shoulder. Breathe.', 'Kulak omuza doğru. Nefes al.')], [L('Neck tilt — left', 'Boyun eğme — sol'), L('Slowly. No bouncing.', 'Yavaşça. Zıplatmadan.')],
    [L('Shoulder rolls', 'Omuz çevirme'), L('Big slow circles, backwards.', 'Büyük, yavaş daireler, geriye doğru.')], [L('Chest opener', 'Göğüs açma'), L('Hands behind you, squeeze shoulder blades.', 'Eller arkada, kürek kemiklerini sık.')],
    [L('Seated twist — right', 'Oturarak burgu — sağ'), L('Hand on the back of the chair.', 'El sandalyenin arkasında.')], [L('Seated twist — left', 'Oturarak burgu — sol'), L('Lengthen your spine as you turn.', 'Dönerken omurganı uzat.')],
    [L('Wrist stretch', 'Bilek esnetme'), L('Arm out, gently pull fingers back.', 'Kol önde, parmakları nazikçe geri çek.')], [L('Forward fold', 'Öne eğilme'), L('Let your head hang heavy between your knees.', 'Başın dizlerinin arasında ağırca sarksın.')],
    [L('Ankle circles', 'Ayak bileği çevirme'), L('Both feet, both directions.', 'İki ayak, iki yön.')]];
  guide(st, S, { per: 20, bowl: false, intro: L('Three minutes, nine moves', 'Üç dakika, dokuz hareket'), outro: L('Back to it, looser.', 'Daha gevşek, işe dönüş.') });
}, () => [[L('Gentle, always', 'Her zaman nazik'), L('Stretch to mild tension, never pain. Skip any move that doesn’t suit you.', 'Hafif gerginliğe kadar esne, asla acıya kadar değil. Sana uymayan hareketi atla.')]]);
})();
