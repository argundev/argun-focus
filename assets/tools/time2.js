(() => {
const { h, L } = F;

/* ---------- Countdown ---------- */
F.tool('countdown', (st) => {
  const list = F.store.get('countdown', []);
  if (!list.length) { const y = new Date().getFullYear() + 1; list.push({ id: F.uid(), n: L('New Year', 'Yılbaşı'), at: +new Date(y, 0, 1) }); }
  const save = () => F.store.set('countdown', list);
  let sel = list[0].id;
  const name = h('div.lbl'), grid = h('div.row.c', { style: { gap: 'clamp(12px,4vw,40px)' } }), sub = h('div.note');
  const unit = l => { const b = h('div.big', { style: { fontSize: 'clamp(48px,12vw,120px)' } }, '0'); grid.append(h('div', { style: { textAlign: 'center' } }, b, h('div.lbl', l))); return b; };
  const D = unit(L('days', 'gün')), H = unit(L('hours', 'saat')), M = unit(L('min', 'dk')), S = unit(L('sec', 'sn'));
  const ul = h('ul.list');
  const draw = () => {
    ul.innerHTML = '';
    list.slice().sort((a, b) => a.at - b.at).forEach(e => ul.append(h('li', { style: { cursor: 'pointer', borderColor: e.id === sel ? 'var(--acc)' : '' }, onclick: () => { sel = e.id; draw(); tick(); } },
      h('span.t', e.n), h('span.mono.mut', { style: { fontSize: '12px' } }, Math.ceil((e.at - Date.now()) / 864e5) + L('d', 'g')),
      h('button.x', { type: 'button', onclick: ev => { ev.stopPropagation(); list.splice(list.indexOf(e), 1); if (sel === e.id && list[0]) sel = list[0].id; save(); draw(); } }, '×'))));
  };
  const tick = () => {
    const e = list.find(x => x.id === sel) || list[0]; if (!e) { name.textContent = L('Add an event', 'Bir etkinlik ekle'); return; }
    let s = Math.max(0, (e.at - Date.now()) / 1000);
    name.textContent = e.n; D.textContent = s / 86400 | 0; H.textContent = String(s % 86400 / 3600 | 0).padStart(2, '0'); M.textContent = String(s % 3600 / 60 | 0).padStart(2, '0'); S.textContent = String(s % 60 | 0).padStart(2, '0');
    sub.textContent = s ? new Date(e.at).toLocaleString(F.lang, { dateStyle: 'full', timeStyle: 'short' }) : L('It’s here.', 'Geldi.');
  };
  const n = h('input.inp', { placeholder: L('Event name', 'Etkinlik adı') }), d = h('input.inp', { type: 'datetime-local' });
  const add = F.btn(L('Add', 'Ekle'), () => { if (!n.value.trim() || !d.value) return; const e = { id: F.uid(), n: n.value.trim(), at: +new Date(d.value) }; list.push(e); sel = e.id; n.value = ''; save(); draw(); tick(); }, '.pri');
  st.append(name, grid, sub, h('div.grid2', { style: { maxWidth: '560px' } }, n, d), add, ul);
  draw(); tick(); setInterval(tick, 1000);
}, () => [[L('Make it real', 'Somutlaştır'), L('A deadline you can see ticking is harder to ignore than a date in a calendar.', 'Tik tak ilerlediğini gördüğün bir son tarih, takvimdeki bir tarihten daha zor görmezden gelinir.')]]);

/* ---------- Interval Timer ---------- */
F.tool('interval', (st) => {
  const c = F.store.get('interval', { w: 45, r: 15, n: 8 });
  let round = 0, phase = 'idle', t, last = -1;
  const big = h('div.big'), lab = h('div.lbl', L('Ready', 'Hazır')), rd = h('div.mid');
  const ring = F.ring('min(360px,74vw)', [lab, big, rd]);
  const btn = F.btn(L('Start', 'Başla'), () => toggle(), '.pri.lg');
  const go = (p) => {
    phase = p; const dur = p === 'work' ? c.w : c.r;
    lab.textContent = p === 'work' ? L('Work', 'Çalış') : L('Rest', 'Dinlen'); rd.textContent = round + ' / ' + c.n;
    st.style.background = p === 'rest' ? 'var(--acc-soft)' : '';
    t = F.timer({ total: dur, onTick: s => { big.textContent = F.fmt(s); ring.set(1 - s / dur); const k = Math.ceil(s); if (k <= 3 && k > 0 && k !== last) { last = k; F.tone(880, .12, .1); } },
      onEnd: () => { F.tone(1320, .5, .14); if (p === 'work') { if (round >= c.n) return done(); go('rest'); } else { round++; go('work'); } } });
    t.start();
  };
  const done = () => { phase = 'idle'; F.chime('end'); lab.textContent = L('All rounds done', 'Tüm turlar bitti'); st.style.background = ''; btn.textContent = L('Again', 'Tekrar'); F.logFocus(c.w * c.n / 60); };
  const toggle = () => { F.ac(); if (phase === 'idle') { round = 1; go('work'); btn.textContent = L('Pause', 'Duraklat'); } else { t.toggle(); btn.textContent = t.running ? L('Pause', 'Duraklat') : L('Resume', 'Devam'); } };
  const num = (k, l, max) => { const i = h('input.inp', { type: 'number', min: 1, max, value: c[k], style: { width: '90px' } }); i.onchange = () => { c[k] = Math.max(1, +i.value || 1); F.store.set('interval', c); if (phase === 'idle') reset(); }; return h('label.f', l, i); };
  const reset = () => { t && t.pause(); phase = 'idle'; big.textContent = F.fmt(c.w); rd.textContent = '0 / ' + c.n; ring.set(0); btn.textContent = L('Start', 'Başla'); st.style.background = ''; };
  st.append(ring, h('div.row.c', btn, F.btn(L('Reset', 'Sıfırla'), reset, '.ghost.lg')), h('div.row.c', num('w', L('Work (s)', 'Çalış (sn)'), 3600), num('r', L('Rest (s)', 'Dinlen (sn)'), 3600), num('n', L('Rounds', 'Tur'), 99)));
  reset();
}, () => [[L('Not just for the gym', 'Sadece spor için değil'), L('Try 45 seconds of flashcards, 15 seconds off. Or 10 minutes of email, then stop — no matter what.', '45 saniye kart çalış, 15 saniye ara ver. Ya da 10 dakika e-posta, sonra ne olursa olsun dur.')]]);

/* ---------- Work Rhythms ---------- */
F.tool('rhythm', (st) => {
  const P = { '52': [52, 17], '90': [90, 20], '50': [50, 10], '25': [25, 5] };
  let k = F.store.get('rhythm', '52'), phase = 'work', t, cycles = 0;
  const big = h('div.big'), lab = h('div.lbl');
  const wave = h('canvas', { style: { width: '100%', maxWidth: '640px', height: '90px' } });
  const btn = F.btn(L('Start', 'Başla'), () => { F.ac(); F.askNotify(); t.toggle(); btn.textContent = t.running ? L('Pause', 'Duraklat') : L('Resume', 'Devam'); }, '.pri.lg');
  const set = p => {
    phase = p; const m = P[k][p === 'work' ? 0 : 1]; lab.textContent = (p === 'work' ? L('Focus', 'Odak') : L('Recover', 'Toparlan')) + ' · ' + m + L(' min', ' dk');
    t && t.pause(); t = F.timer({ total: m * 60, onTick: s => { big.textContent = F.fmt(s); drawWave(1 - s / (m * 60)); }, onEnd: () => { F.chime('end'); if (p === 'work') { cycles++; F.logFocus(m); F.notify(L('Recover', 'Toparlan'), ''); set('rest'); } else { F.notify(L('Focus', 'Odak'), ''); set('work'); } t.start(); } });
    t.reset(); btn.textContent = L('Start', 'Başla');
  };
  const drawWave = p => {
    const r = wave.getBoundingClientRect(), d = devicePixelRatio || 1; if (wave.width !== (r.width * d | 0)) { wave.width = r.width * d; wave.height = r.height * d; }
    const x = wave.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); const W = r.width, H = r.height; x.clearRect(0, 0, W, H);
    const [a, b] = P[k], tot = a + b, pos = ((phase === 'work' ? 0 : a) + p * (phase === 'work' ? a : b)) / tot;
    x.lineWidth = 2; x.strokeStyle = F.css('--line2'); x.beginPath();
    for (let i = 0; i <= W; i++) { const u = i / W; const y = u < a / tot ? Math.sin(u / (a / tot) * Math.PI) : -Math.sin((u - a / tot) / (b / tot) * Math.PI) * .5; x.lineTo(i, H / 2 - y * H * .38); } x.stroke();
    const u = pos, y = u < a / tot ? Math.sin(u / (a / tot) * Math.PI) : -Math.sin((u - a / tot) / (b / tot) * Math.PI) * .5;
    x.fillStyle = F.css('--acc'); x.beginPath(); x.arc(u * W, H / 2 - y * H * .38, 6, 0, 7); x.fill();
  };
  st.append(F.seg(Object.keys(P).map(q => [q, P[q][0] + '/' + P[q][1]]), k, v => { k = v; F.store.set('rhythm', v); set('work'); }), lab, big, wave, btn);
  set('work');
}, () => [[L('Ultradian rhythms', 'Ultradyen ritimler'), L('Energy rises and falls in roughly 90-minute waves through the day. Work with the wave, rest in the trough.', 'Enerji gün boyunca yaklaşık 90 dakikalık dalgalarla iner çıkar. Dalgayla çalış, çukurda dinlen.')],
  [L('52/17', '52/17'), L('A pattern found among the most productive people in one large time-tracking study.', 'Büyük bir zaman takibi çalışmasında en verimli kişiler arasında bulunan bir düzen.')]]);

/* ---------- Meditation Bell ---------- */
F.tool('bell', (st) => {
  let dur = 10, every = 0, t, nextBell = 0;
  const big = h('div.big'), lab = h('div.lbl', L('Sit comfortably', 'Rahatça otur'));
  const ring = F.ring('min(360px,74vw)', [lab, big]);
  const btn = F.btn(L('Begin', 'Başla'), () => {
    F.ac();
    if (t && t.running) { t.pause(); btn.textContent = L('Begin', 'Başla'); reset(); return; }
    F.bowl(196); setTimeout(() => F.bowl(196, .16), 2600); setTimeout(() => F.bowl(196, .12), 5200);
    lab.textContent = L('Sitting', 'Oturuyor'); nextBell = every ? dur * 60 - every * 60 : -1;
    t = F.timer({ total: dur * 60, onTick: s => { big.textContent = F.fmt(s); ring.set(1 - s / (dur * 60)); if (every && s <= nextBell && s > 1) { F.bowl(262, .14, 5); nextBell -= every * 60; } },
      onEnd: () => { F.bowl(196); setTimeout(() => F.bowl(147, .2), 3000); lab.textContent = L('Gently return', 'Nazikçe geri dön'); btn.textContent = L('Begin', 'Başla'); F.logFocus(dur); } });
    t.start(); btn.textContent = L('End', 'Bitir');
  }, '.pri.lg');
  const reset = () => { big.textContent = F.fmt(dur * 60); ring.set(0); lab.textContent = L('Sit comfortably', 'Rahatça otur'); };
  st.append(F.seg([[5, '5m'], [10, '10m'], [15, '15m'], [20, '20m'], [30, '30m']], dur, v => { dur = +v; reset(); }), ring, btn,
    h('div.row.c', h('span.lbl', L('Interval bell', 'Ara çan')), F.seg([[0, L('Off', 'Kapalı')], [2, '2m'], [5, '5m'], [10, '10m']], every, v => every = +v)),
    F.btn(L('Strike the bowl', 'Çanağa vur'), () => F.bowl(220), '.ghost.sm'));
  reset();
}, () => [[L('Three bells', 'Üç çan'), L('Three strikes to begin, two to end. Interval bells are gentle check-ins: where is your attention now?', 'Başlamak için üç vuruş, bitirmek için iki. Ara çanlar nazik yoklamalardır: dikkatin şu an nerede?')]]);

/* ---------- Stopwatch ---------- */
F.tool('laps', (st) => {
  let t0 = 0, acc = 0, run = false, laps = [], lapStart = 0, raf;
  const big = h('div.big', { style: { fontSize: 'clamp(56px,14vw,140px)' } }, '0:00.00');
  const f = ms => F.fmt(ms / 1000 | 0) + '.' + String((ms % 1000) / 10 | 0).padStart(2, '0');
  const el = () => acc + (run ? performance.now() - t0 : 0);
  const loop = () => { big.textContent = f(el()); if (run) raf = requestAnimationFrame(loop); };
  const ul = h('ul.list');
  const a = F.btn(L('Start', 'Başla'), () => { if (run) { acc = el(); run = false; a.textContent = L('Resume', 'Devam'); b.textContent = L('Reset', 'Sıfırla'); } else { t0 = performance.now(); run = true; loop(); a.textContent = L('Stop', 'Durdur'); b.textContent = L('Lap', 'Tur'); } }, '.pri.lg');
  const b = F.btn(L('Lap', 'Tur'), () => {
    if (run) { const e = el(); laps.push(e - lapStart); lapStart = e; F.chime('tick'); }
    else { acc = 0; laps = []; lapStart = 0; big.textContent = f(0); a.textContent = L('Start', 'Başla'); }
    draw();
  }, '.ghost.lg');
  const draw = () => {
    ul.innerHTML = ''; const mn = Math.min(...laps), mx = Math.max(...laps);
    laps.slice().reverse().forEach((l, i) => ul.append(h('li', h('span.mono.mut', '#' + (laps.length - i)), h('span.t.mono', { style: { color: laps.length > 2 && l === mn ? 'var(--ok)' : laps.length > 2 && l === mx ? 'var(--bad)' : '' } }, f(l)))));
  };
  F.key(e => { if (e.code === 'Space') { e.preventDefault(); a.click(); } if (e.key === 'l') b.click(); });
  st.append(big, h('div.row.c', a, b), ul);
}, () => [[L('Keys', 'Tuşlar'), L('Space to start/stop, L for a lap.', 'Başlat/durdur için boşluk, tur için L.')]]);

/* ---------- Focus Clock ---------- */
F.tool('clock', (st) => {
  let h24 = F.store.get('clock24', true), tickOn = false, last = -1;
  const time = h('div.big', { style: { fontSize: 'clamp(64px,17vw,180px)' } }), date = h('div.lbl');
  const ring = F.ring('min(520px,86vw)', [time, date]);
  const loop = () => {
    const n = new Date(); let H = n.getHours(); const ap = H < 12 ? 'AM' : 'PM'; if (!h24) H = H % 12 || 12;
    time.textContent = String(H).padStart(h24 ? 2 : 1, '0') + ':' + String(n.getMinutes()).padStart(2, '0');
    date.textContent = n.toLocaleDateString(F.lang, { weekday: 'long', day: 'numeric', month: 'long' }) + (h24 ? '' : ' · ' + ap);
    ring.set((n.getSeconds() + n.getMilliseconds() / 1000) / 60);
    if (tickOn && n.getSeconds() !== last) { last = n.getSeconds(); F.tone(2000, .03, .03, 'triangle'); }
    requestAnimationFrame(loop);
  };
  ring.querySelector('.fg').style.transition = 'none';
  st.append(ring, h('div.row.c', F.seg([[1, '24h'], [0, '12h']], h24 ? 1 : 0, v => { h24 = !!+v; F.store.set('clock24', h24); }),
    h('label.chk', h('input', { type: 'checkbox', onchange: e => { tickOn = e.target.checked; F.ac(); } }), L('Ticking', 'Tik tak'))));
  loop();
}, () => [[L('Tip', 'İpucu'), L('Use focus mode on a tablet or old phone next to your desk. A clock that does nothing else.', 'Masanın yanındaki bir tablette ya da eski telefonda odak modunu kullan. Başka hiçbir şey yapmayan bir saat.')]]);

/* ---------- Grow a Tree ---------- */
F.tool('grow', (st) => {
  const forest = F.store.get('forest', []);
  let mins = 25, run = false, endAt = 0, total = 0, seed = 1, dead = false, hiddenAt = 0;
  st.classList.add('flush');
  const wrap = h('div', { style: { position: 'relative', width: '100%' } });
  st.append(wrap);
  const c = F.canvas(wrap, () => draw());
  const ui = h('div.col', { style: { alignItems: 'center', padding: '0 16px 22px', gap: '14px', width: '100%' } });
  const lab = h('div.mid', { style: { fontFamily: 'var(--mono)', fontSize: '28px' } }, F.fmt(mins * 60));
  const msg = h('div.note', L('Stay on this page. If you leave for more than 10 seconds, the tree wilts.', 'Bu sayfada kal. 10 saniyeden fazla ayrılırsan ağaç solar.'));
  const seg = F.seg([[10, '10m'], [25, '25m'], [45, '45m'], [60, '60m'], [90, '90m']], mins, v => { if (!run) { mins = +v; lab.textContent = F.fmt(mins * 60); } });
  const btn = F.btn('🌱 ' + L('Plant', 'Ek'), () => {
    F.ac();
    if (run) { if (confirm(L('Give up? The tree will wilt.', 'Vazgeç? Ağaç solacak.'))) wilt(); return; }
    run = true; dead = false; total = mins * 60; endAt = Date.now() + total * 1000; seed = Math.random() * 1e6 | 0; btn.textContent = L('Give up', 'Vazgeç'); F.wake(true);
  }, '.pri.lg');
  const row = h('div.row.c', { style: { fontSize: '22px', gap: '4px', maxWidth: '600px' } });
  const drawForest = () => { row.innerHTML = ''; forest.slice(-40).forEach(f => row.append(h('span', { title: f.d + ' · ' + f.m + 'm' }, f.ok ? '🌳' : '🥀'))); };
  ui.append(seg, lab, btn, msg, h('div.lbl', L('Your forest', 'Ormanın') + ' · ' + forest.filter(f => f.ok).length), row);
  st.append(ui);
  const wilt = () => { run = false; dead = true; forest.push({ d: F.today(), m: mins, ok: false }); F.store.set('forest', forest); btn.textContent = '🌱 ' + L('Plant', 'Ek'); F.chime('bad'); F.wake(false); drawForest(); msg.textContent = L('The tree wilted. Plant another.', 'Ağaç soldu. Bir tane daha ek.'); };
  document.addEventListener('visibilitychange', () => { if (!run) return; if (document.hidden) hiddenAt = Date.now(); else if (Date.now() - hiddenAt > 10000) wilt(); });
  let prog = 0;
  function draw() {
    const { ctx, W, H } = c; if (!W) return;
    ctx.clearRect(0, 0, W, H);
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'transparent'); g.addColorStop(1, F.css('--acc-soft')); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = F.css('--line2'); ctx.beginPath(); ctx.ellipse(W / 2, H - 30, Math.min(W * .3, 180), 12, 0, 0, 7); ctx.fill();
    let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const p = prog, leaf = dead ? '#8a6d4b' : F.css('--acc'), wood = dead ? '#6b5a48' : F.css('--fg');
    const br = (x, y, len, ang, depth, maxD) => {
      if (depth > maxD) return;
      const grow = Math.max(0, Math.min(1, p * (maxD + 1) - depth));
      if (grow <= 0) return;
      const droop = dead ? .5 * depth : 0;
      const x2 = x + Math.cos(ang + droop * .1) * len * grow, y2 = y + Math.sin(ang) * len * grow + droop * 4;
      ctx.strokeStyle = wood; ctx.lineWidth = Math.max(1, (maxD - depth + 1) * 1.8); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke();
      if (depth >= maxD - 2 && grow > .6) { ctx.fillStyle = leaf; ctx.globalAlpha = .75; ctx.beginPath(); ctx.arc(x2, y2, 3 + r() * 5, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      const n = 2 + (r() < .3);
      for (let i = 0; i < n; i++) br(x2, y2, len * (.68 + r() * .12), ang + (i - (n - 1) / 2) * (.45 + r() * .3), depth + 1, maxD);
    };
    if (run || dead || p > 0) br(W / 2, H - 30, Math.min(H * .2, 90), -Math.PI / 2, 0, 7);
    else { ctx.fillStyle = F.css('--acc'); ctx.beginPath(); ctx.ellipse(W / 2, H - 36, 5, 7, 0, 0, 7); ctx.fill(); }
  }
  const loop = () => {
    if (run) {
      const left = Math.max(0, (endAt - Date.now()) / 1000); prog = 1 - left / total; lab.textContent = F.fmt(left);
      if (left <= 0) { run = false; F.chime('end'); F.logFocus(mins); forest.push({ d: F.today(), m: mins, ok: true }); F.store.set('forest', forest); drawForest(); btn.textContent = '🌱 ' + L('Plant another', 'Bir tane daha ek'); msg.textContent = L('A tree for your forest.', 'Ormanına bir ağaç.'); F.wake(false); }
    } else if (!dead && prog < 1 && !endAt) prog = 0;
    draw(); requestAnimationFrame(loop);
  };
  c.cv.style.height = 'min(46vh,380px)';
  drawForest(); loop();
}, () => [[L('Gentle stakes', 'Nazik bir bedel'), L('Something small depends on you staying. That is often enough to stop the reflexive tab switch.', 'Kalmana bağlı küçük bir şey var. Bu, refleksle sekme değiştirmeyi durdurmak için çoğu zaman yeterlidir.')]]);

/* ---------- Routine Chain ---------- */
F.tool('chain', (st) => {
  const steps = F.store.get('chain', [{ n: L('Clear desk', 'Masayı topla'), m: 2 }, { n: L('Deep work', 'Derin çalışma'), m: 25 }, { n: L('Review', 'Gözden geçir'), m: 5 }, { n: L('Stretch', 'Esne'), m: 3 }]);
  const save = () => F.store.set('chain', steps);
  let cur = -1, t;
  const big = h('div.big', { style: { fontSize: 'clamp(56px,13vw,120px)' } }), lab = h('div.mid', { style: { textAlign: 'center' } });
  const bar = h('div.prog', h('i', { style: { width: '0' } }));
  const ul = h('ul.list');
  const draw = () => {
    ul.innerHTML = '';
    steps.forEach((s, i) => {
      const n = h('input.inp', { value: s.n, style: { padding: '6px 10px', flex: 1 } }), m = h('input.inp', { type: 'number', min: 1, value: s.m, style: { padding: '6px 8px', width: '70px' } });
      n.onchange = () => { s.n = n.value; save(); }; m.onchange = () => { s.m = Math.max(1, +m.value || 1); save(); idle(); };
      ul.append(h('li', { style: { borderColor: i === cur ? 'var(--acc)' : '', opacity: cur > i ? .5 : 1 } }, h('span.mono.mut', i + 1), n, m, h('span.mut', L('m', 'dk')), h('button.x', { type: 'button', onclick: () => { steps.splice(i, 1); save(); draw(); idle(); } }, '×')));
    });
  };
  const idle = () => { const tot = steps.reduce((a, s) => a + s.m, 0); big.textContent = F.fmt(tot * 60); lab.textContent = L('Total routine', 'Toplam rutin'); bar.firstChild.style.width = '0'; };
  const run = i => {
    cur = i; draw(); if (i >= steps.length) { cur = -1; draw(); F.chime('end'); lab.textContent = L('Routine complete', 'Rutin tamam'); btn.textContent = L('Run routine', 'Rutini çalıştır'); return; }
    const s = steps[i]; lab.textContent = s.n; F.chime('soft');
    t = F.timer({ total: s.m * 60, onTick: x => { big.textContent = F.fmt(x); bar.firstChild.style.width = (1 - x / (s.m * 60)) * 100 + '%'; }, onEnd: () => { F.logFocus(s.m); F.notify(s.n + ' ✓', steps[i + 1] ? steps[i + 1].n : ''); run(i + 1); } });
    t.start();
  };
  const btn = F.btn(L('Run routine', 'Rutini çalıştır'), () => { F.ac(); F.askNotify(); if (cur < 0) { run(0); btn.textContent = L('Pause', 'Duraklat'); } else { t.toggle(); btn.textContent = t.running ? L('Pause', 'Duraklat') : L('Resume', 'Devam'); } }, '.pri.lg');
  st.append(lab, big, h('div.w100', bar), h('div.row.c', btn, F.btn(L('Skip step', 'Adımı atla'), () => { if (cur >= 0) { t.pause(); run(cur + 1); } }, '.ghost.lg')), ul,
    F.btn('+ ' + L('Add step', 'Adım ekle'), () => { steps.push({ n: L('New step', 'Yeni adım'), m: 5 }); save(); draw(); idle(); }, '.sm'));
  draw(); idle();
}, () => [[L('Routines remove decisions', 'Rutinler kararları kaldırır'), L('Once the chain is set, you don’t decide what’s next. You just follow the timer.', 'Zincir kurulduktan sonra sırada ne olduğuna karar vermezsin. Sadece sayacı izlersin.')]]);

/* ---------- Just One Minute ---------- */
F.tool('one-minute', (st) => {
  let t0 = 0, iv, phase = 0;
  const n = F.store.get('oneMin', 0);
  const big = h('div.big', '1:00'), lab = h('div.mid', { style: { textAlign: 'center' } }, L('Just one minute. You can stop after.', 'Sadece bir dakika. Sonra bırakabilirsin.'));
  const task = h('input.inp', { placeholder: L('The thing you’ve been putting off', 'Ertelediğin şey'), style: { textAlign: 'center', fontSize: '18px' } });
  const btn = F.btn(L('Start one minute', 'Bir dakika başla'), () => {
    F.ac();
    if (phase === 0) { phase = 1; t0 = Date.now(); btn.classList.add('hide'); lab.textContent = task.value || L('Go.', 'Başla.'); iv = setInterval(tick, 250); }
  }, '.pri.lg');
  const more = h('div.row.c.hide', F.btn(L('Keep going', 'Devam et'), () => { phase = 2; more.classList.add('hide'); lab.textContent = (task.value || '') + ' · ' + L('in flow', 'akışta'); }, '.pri.lg'), F.btn(L('Stop here', 'Burada dur'), () => stop(), '.ghost.lg'));
  const tick = () => {
    const s = (Date.now() - t0) / 1000;
    if (phase === 1) { big.textContent = F.fmt(60 - s); if (s >= 60) { F.chime('soft'); phase = 1.5; more.classList.remove('hide'); big.textContent = '0:00'; lab.textContent = L('You started. Want to keep going?', 'Başladın. Devam etmek ister misin?'); } }
    if (phase === 2) big.textContent = '+' + F.fmt(s - 60);
  };
  const stop = () => { clearInterval(iv); F.logFocus((Date.now() - t0) / 60000); F.store.set('oneMin', n + 1); phase = 0; big.textContent = '1:00'; btn.classList.remove('hide'); more.classList.add('hide'); lab.textContent = L('That counts. Well done.', 'Bu sayılır. Aferin.'); };
  const stopB = F.btn(L('Done', 'Bitti'), () => { if (phase >= 1) stop(); }, '.ghost.sm');
  st.append(h('div.w100', task), lab, big, btn, more, stopB, h('div.note', n ? L('Started ' + n + ' times so far.', 'Şimdiye kadar ' + n + ' kez başladın.') : ''));
}, () => [[L('Starting is the hard part', 'Zor olan başlamak'), L('Resistance is strongest before you begin. A one-minute promise is too small to argue with.', 'Direnç, başlamadan önce en güçlüdür. Bir dakikalık söz, tartışılamayacak kadar küçüktür.')]]);

/* ---------- Move Reminder ---------- */
F.tool('move', (st) => {
  const tips = [
    L('Stand up and reach for the ceiling.', 'Ayağa kalk ve tavana uzan.'), L('Roll your shoulders back five times.', 'Omuzlarını beş kez geriye çevir.'), L('Drink a glass of water.', 'Bir bardak su iç.'),
    L('Walk to the window and back.', 'Pencereye kadar yürü ve dön.'), L('Look at the farthest thing you can see.', 'Görebildiğin en uzak şeye bak.'), L('Ten slow neck turns.', 'On yavaş boyun çevirme.'),
    L('Squeeze your shoulder blades together.', 'Kürek kemiklerini birbirine sıkıştır.'), L('Shake out your hands and wrists.', 'Ellerini ve bileklerini silkele.'), L('Three deep breaths, standing.', 'Ayakta üç derin nefes.'),
    L('Ten calf raises.', 'On kez parmak ucunda yüksel.'), L('Sit back down a little taller.', 'Biraz daha dik otur.')];
  let every = F.store.get('moveEvery', 30), t, n = 0;
  const big = h('div.big'), msg = h('div.mid', { style: { textAlign: 'center', minHeight: '1.2em', maxWidth: '640px' } }, '');
  const ring = F.ring('min(320px,70vw)', [h('div.lbl', L('Next move in', 'Sonraki hareket')), big]);
  const cnt = h('div.note');
  const run = () => { t && t.pause(); t = F.timer({ total: every * 60, onTick: s => { big.textContent = F.fmt(s); ring.set(1 - s / (every * 60)); }, onEnd: alert }); t.start(); };
  const alert = () => { const tip = F.pick(tips); msg.textContent = tip; st.classList.add('flash'); setTimeout(() => st.classList.remove('flash'), 600); F.chime('soft'); F.notify(L('Time to move', 'Hareket zamanı'), tip); n++; cnt.textContent = L('Moves today: ', 'Bugünkü hareket: ') + n; run(); };
  const btn = F.btn(L('Start', 'Başla'), () => { F.ac(); F.askNotify(); if (t && t.running) { t.pause(); btn.textContent = L('Start', 'Başla'); } else { run(); btn.textContent = L('Stop', 'Durdur'); } }, '.pri.lg');
  st.append(F.seg([[20, '20m'], [30, '30m'], [45, '45m'], [60, '60m']], every, v => { every = +v; F.store.set('moveEvery', every); big.textContent = F.fmt(every * 60); if (t && t.running) run(); }), ring, msg, h('div.row.c', btn, F.btn(L('Give me one now', 'Şimdi bir tane ver'), () => msg.textContent = F.pick(tips), '.ghost.lg')), cnt);
  big.textContent = F.fmt(every * 60);
}, () => [[L('Sitting still dulls focus', 'Hareketsizlik odağı köreltir'), L('A minute of movement every half hour brings blood, and attention, back.', 'Her yarım saatte bir dakikalık hareket, kanı ve dikkati geri getirir.')]]);
})();
