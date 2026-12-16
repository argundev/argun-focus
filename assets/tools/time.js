(() => {
const { h, L } = F;
const baseTitle = () => document.title;

/* ---------- Pomodoro ---------- */
F.tool('pomodoro', (st) => {
  const cfg = F.store.get('pomo', { focus: 25, short: 5, long: 15, every: 4 });
  let mode = 'focus', done = 0, title0 = baseTitle();
  const names = { focus: L('Focus', 'Odak'), short: L('Short break', 'Kısa mola'), long: L('Long break', 'Uzun mola') };
  const big = h('div.big', '25:00'), lab = h('div.lbl', names.focus);
  const ring = F.ring('min(400px,78vw)', [lab, big]);
  const dots = h('div.row.c');
  const startB = h('button.btn.pri.lg', { type: 'button' }, L('Start', 'Başla'));
  const seg = F.seg(Object.entries(names), mode, v => setMode(v));
  const t = F.timer({
    total: cfg.focus * 60,
    onTick: s => { big.textContent = F.fmt(s); ring.set(1 - s / t.total); document.title = (t.running ? F.fmt(s) + ' · ' : '') + title0; },
    onEnd: () => {
      F.chime('end');
      if (mode === 'focus') { done++; F.logFocus(cfg.focus); F.notify(L('Focus done', 'Odak bitti'), L('Take a break.', 'Biraz mola ver.')); setMode(done % cfg.every === 0 ? 'long' : 'short'); }
      else { F.notify(L('Break over', 'Mola bitti'), L('Back to it.', 'İşe dönüş.')); setMode('focus'); }
      drawDots(); startB.textContent = L('Start', 'Başla');
    }
  });
  const setMode = m => { mode = m; seg.set(m); lab.textContent = names[m]; t.reset(cfg[m] * 60); startB.textContent = L('Start', 'Başla'); };
  const drawDots = () => { dots.innerHTML = ''; for (let i = 0; i < cfg.every; i++) dots.append(h('span', { style: { width: '8px', height: '8px', borderRadius: '50%', background: i < done % cfg.every || (done && done % cfg.every === 0) ? 'var(--acc)' : 'var(--line2)' } })); };
  const toggle = () => { F.ac(); F.askNotify(); t.toggle(); startB.textContent = t.running ? L('Pause', 'Duraklat') : L('Resume', 'Devam'); };
  startB.onclick = toggle;
  const num = (k, lbl) => { const i = h('input.inp', { type: 'number', min: 1, max: k === 'every' ? 12 : 180, value: cfg[k], style: { width: '84px' } }); i.onchange = () => { cfg[k] = Math.max(1, Math.min(180, +i.value || 1)); F.store.set('pomo', cfg); if (!t.running) setMode(mode); drawDots(); }; return h('label.f', lbl, i); };
  const set = h('div.row.c.hide', num('focus', L('Focus', 'Odak')), num('short', L('Short', 'Kısa')), num('long', L('Long', 'Uzun')), num('every', L('Long every', 'Uzun her')));
  st.append(seg, ring, dots, h('div.row.c', startB,
    h('button.btn.lg.ghost', { type: 'button', onclick: () => setMode(mode) }, L('Reset', 'Sıfırla')),
    h('button.btn.lg.ghost', { type: 'button', onclick: () => { if (mode === 'focus') { done++; setMode(done % cfg.every === 0 ? 'long' : 'short'); } else setMode('focus'); drawDots(); } }, L('Skip', 'Atla')),
    h('button.btn.lg.ghost', { type: 'button', onclick: () => set.classList.toggle('hide') }, '⚙')), set);
  addEventListener('keydown', e => { if (e.code === 'Space' && e.target === document.body) { e.preventDefault(); toggle(); } });
  setMode('focus'); drawDots();
}, () => [[L('Why it works', 'Neden işe yarar'), L('A fixed, short window lowers the cost of starting. The break is part of the method, not a reward.', 'Sabit ve kısa bir zaman dilimi başlamanın maliyetini düşürür. Mola, yöntemin bir parçasıdır; ödül değil.')],
  [L('Shortcuts', 'Kısayollar'), L('Space starts and pauses. The tab title shows the countdown so you can hide this page.', 'Boşluk tuşu başlatır ve duraklatır. Sekme başlığı geri sayımı gösterir, sayfayı gizleyebilirsin.')]]);

/* ---------- Deep Work ---------- */
F.tool('deep-work', (st) => {
  const hist = F.store.get('deep', []);
  let step = 0, mins = 90, intent = '', leaves = 0, t, title0 = baseTitle();
  const view = h('div.col', { style: { alignItems: 'center', width: '100%', gap: '22px' } });
  st.append(view);
  const onVis = () => { if (document.hidden && t && t.running) leaves++; };
  document.addEventListener('visibilitychange', onVis);
  const render = () => {
    view.innerHTML = '';
    if (step === 0) {
      const inp = h('input.inp', { placeholder: L('What will you finish in this session?', 'Bu oturumda neyi bitireceksin?'), value: intent, style: { fontSize: '20px', textAlign: 'center', fontFamily: 'var(--serif)' } });
      const checks = [L('Phone in another room', 'Telefon başka odada'), L('Notifications off', 'Bildirimler kapalı'), L('Water on the desk', 'Masada su var'), L('Only the tabs you need', 'Sadece gereken sekmeler açık')]
        .map(c => h('label.chk', h('input', { type: 'checkbox' }), c));
      const go = h('button.btn.pri.lg', { type: 'button' }, L('Begin', 'Başla') + ' →');
      go.onclick = () => { intent = inp.value.trim() || L('Deep work', 'Derin çalışma'); step = 1; leaves = 0; F.ac(); F.askNotify(); render(); };
      inp.onkeydown = e => { if (e.key === 'Enter') go.click(); };
      view.append(h('div.lbl', L('Step 1 · Intention', 'Adım 1 · Niyet')), h('div.w100', inp),
        F.seg([[25, '25m'], [50, '50m'], [90, '90m'], [120, '2h']], mins, v => mins = +v),
        h('div.col', { style: { alignSelf: 'center' } }, checks), go);
      if (hist.length) view.append(h('div.w100', h('div.lbl', { style: { margin: '18px 0 8px' } }, L('Past sessions', 'Geçmiş oturumlar')),
        h('ul.list', hist.slice(-5).reverse().map(s => h('li', h('span.mono.mut', s.d.slice(5)), h('span.t', s.i), h('span.mono', s.m + 'm'), h('span.acc', '★'.repeat(s.r)))))));
      setTimeout(() => inp.focus(), 50);
    } else if (step === 1) {
      const big = h('div.big', F.fmt(mins * 60));
      const bar = h('div', { style: { height: '2px', background: 'var(--acc)', width: '0%', transition: 'width .3s linear' } });
      t = F.timer({ total: mins * 60, onTick: s => { big.textContent = F.fmt(s); bar.style.width = (100 - s / (mins * 60) * 100) + '%'; document.title = F.fmt(s) + ' · ' + intent; }, onEnd: () => { F.chime('end'); F.notify(L('Session complete', 'Oturum tamam'), intent); finish(mins); } });
      const stopB = h('button.btn.ghost', { type: 'button', onclick: () => { if (confirm(L('End the session early?', 'Oturumu erken bitir?'))) finish((mins * 60 - t.left) / 60); } }, L('End early', 'Erken bitir'));
      view.append(h('div.lbl', L('In session', 'Oturumda')), h('div.mid', { style: { textAlign: 'center', maxWidth: '720px' } }, intent), big,
        h('div.w100', { style: { background: 'var(--line)', height: '2px' } }, bar), stopB);
      t.start();
      F.max(true);
    } else {
      const notes = h('textarea.inp', { rows: 3, placeholder: L('One line: what happened?', 'Tek satır: ne oldu?') });
      let rate = 3;
      const stars = h('div.row.c', [1, 2, 3, 4, 5].map(n => h('button.btn.sm', { type: 'button', 'data-n': n, onclick: e => { rate = n; paint(); } }, '★')));
      const paint = () => [...stars.children].forEach(b => { b.style.color = +b.dataset.n <= rate ? 'var(--acc)' : 'var(--dim)'; });
      paint();
      view.append(h('div.lbl', L('Step 3 · Reflect', 'Adım 3 · Değerlendir')), h('div.mid', L('Well done.', 'Tebrikler.')),
        h('div.stats', h('div.stat', h('b', Math.round(step.m) + 'm'), h('span', L('focused', 'odak'))), h('div.stat', h('b', leaves), h('span', L('tab leaves', 'sekme kaçışı')))),
        h('div.lbl', L('How deep was it?', 'Ne kadar derindi?')), stars, h('div.w100', notes),
        h('button.btn.pri.lg', { type: 'button', onclick: () => { hist.push({ d: F.today(), i: intent, m: Math.round(step.m), r: rate, n: notes.value }); F.store.set('deep', hist.slice(-60)); intent = ''; step = 0; render(); } }, L('Save & close', 'Kaydet ve kapat')));
    }
  };
  const finish = m => { t && t.pause(); document.title = title0; F.max(false); F.logFocus(m); step = { m }; render(); };
  render();
}, () => [[L('The ritual matters', 'Ritüel önemlidir'), L('Naming one outcome and removing distractions before you start does most of the work.', 'Başlamadan önce tek bir sonucu adlandırmak ve dikkat dağıtıcıları kaldırmak işin çoğunu yapar.')],
  [L('Honest stats', 'Dürüst istatistik'), L('We count every time you leave the tab during a session. Only you see it.', 'Oturum sırasında sekmeden her ayrılışını sayarız. Bunu sadece sen görürsün.')]]);

/* ---------- Flow Timer ---------- */
F.tool('flow', (st) => {
  let start = 0, acc = 0, iv = 0, phase = 'idle', brk;
  const big = h('div.big', '0:00'), lab = h('div.lbl', L('Ready when you are', 'Hazır olduğunda'));
  const earned = h('div.mut', { style: { fontFamily: 'var(--serif)', fontSize: '20px' } }, '');
  const a = h('button.btn.pri.lg', { type: 'button' }, L('Start flowing', 'Akışa başla'));
  const b = h('button.btn.lg.ghost.hide', { type: 'button' }, L('Take my break', 'Molamı al'));
  const el = () => acc + (phase === 'flow' ? (Date.now() - start) / 1000 : 0);
  const tick = () => { const s = el(); big.textContent = F.fmt(s); earned.textContent = L('Break earned: ', 'Kazanılan mola: ') + F.fmt(s / 5); };
  a.onclick = () => {
    F.ac();
    if (phase === 'flow') { acc = el(); phase = 'paused'; clearInterval(iv); a.textContent = L('Resume', 'Devam'); lab.textContent = L('Paused', 'Duraklatıldı'); F.wake(false); return; }
    if (phase === 'break') { brk.pause(); }
    phase = 'flow'; start = Date.now(); iv = setInterval(tick, 500); tick(); F.wake(true);
    a.textContent = L('Pause', 'Duraklat'); lab.textContent = L('In flow', 'Akışta'); b.classList.remove('hide'); big.style.color = '';
  };
  b.onclick = () => {
    const s = el(); clearInterval(iv); F.logFocus(s / 60); acc = 0; phase = 'break'; b.classList.add('hide');
    lab.textContent = L('Break', 'Mola'); a.textContent = L('Skip break, flow again', 'Molayı atla, yeniden akış'); big.style.color = 'var(--acc)';
    brk = F.timer({ total: Math.max(60, s / 5), onTick: x => { big.textContent = F.fmt(x); earned.textContent = L('Focused for ', 'Odak süresi: ') + F.fmt(s); }, onEnd: () => { F.chime('end'); F.notify(L('Break over', 'Mola bitti'), ''); lab.textContent = L('Ready when you are', 'Hazır olduğunda'); a.textContent = L('Start flowing', 'Akışa başla'); phase = 'idle'; big.style.color = ''; } });
    brk.start();
  };
  st.append(lab, big, earned, h('div.row.c', a, b));
}, () => [[L('No interruptions', 'Kesinti yok'), L('Unlike Pomodoro, nothing cuts you off mid-thought. Stop when you naturally reach a stopping point.', 'Pomodoro’nun aksine hiçbir şey düşüncenin ortasında seni kesmez. Doğal bir durma noktasına gelince dur.')],
  [L('The 5:1 rule', '5:1 kuralı'), L('Every five minutes of focus earns one minute of rest. Fifty minutes? Ten-minute break.', 'Her beş dakika odak bir dakika mola kazandırır. Elli dakika mı? On dakika mola.')]]);

/* ---------- Hourglass ---------- */
F.tool('hourglass', (st) => {
  let total = 300, t0 = 0, run = false, raf = 0, endAt = 0, left = total;
  const cv = h('canvas', { style: { width: 'min(300px,70vw)', height: 'min(440px,103vw)', cursor: 'pointer' } });
  const lab = h('div.mid.mono', { style: { fontFamily: 'var(--mono)', fontSize: '22px' } }, F.fmt(total));
  const seg = F.seg([[60, '1m'], [180, '3m'], [300, '5m'], [600, '10m'], [900, '15m'], [1800, '30m']], total, v => { total = +v; reset(); });
  const grains = [];
  const ctx = cv.getContext('2d');
  const size = () => { const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1; cv.width = r.width * d; cv.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
  const draw = () => {
    const W = cv.width / (devicePixelRatio || 1), H = cv.height / (devicePixelRatio || 1);
    const fg = F.css('--fg'), acc = F.css('--acc'), line = F.css('--line2');
    ctx.clearRect(0, 0, W, H);
    const cx = W / 2, top = 18, bot = H - 18, mid = H / 2, hw = W / 2 - 22, neck = 5;
    const shape = () => { ctx.beginPath(); ctx.moveTo(cx - hw, top); ctx.lineTo(cx + hw, top); ctx.bezierCurveTo(cx + hw, mid - 40, cx + neck, mid - 18, cx + neck, mid); ctx.bezierCurveTo(cx + neck, mid + 18, cx + hw, mid + 40, cx + hw, bot); ctx.lineTo(cx - hw, bot); ctx.bezierCurveTo(cx - hw, mid + 40, cx - neck, mid + 18, cx - neck, mid); ctx.bezierCurveTo(cx - neck, mid - 18, cx - hw, mid - 40, cx - hw, top); ctx.closePath(); };
    const p = 1 - left / total;
    ctx.save(); shape(); ctx.clip();
    ctx.fillStyle = acc;
    // top sand: a level that drops, with a dip in the center
    const topLevel = top + 30 + (mid - top - 34) * p;
    ctx.beginPath(); ctx.moveTo(0, topLevel); ctx.quadraticCurveTo(cx, topLevel + 26 * Math.min(1, p * 6), W, topLevel); ctx.lineTo(W, mid); ctx.lineTo(0, mid); ctx.closePath(); if (p < 1) ctx.fill();
    // bottom pile
    const ph = (bot - mid - 22) * p;
    ctx.beginPath(); ctx.moveTo(0, bot); ctx.lineTo(0, bot - ph * .55); ctx.quadraticCurveTo(cx, bot - ph * 1.5 - 4, W, bot - ph * .55); ctx.lineTo(W, bot); ctx.closePath(); if (p > 0) ctx.fill();
    // stream + grains
    if (run && left > 0) {
      ctx.fillRect(cx - .8, mid, 1.6, bot - mid - ph * 1.1);
      for (let i = 0; i < 2; i++) grains.push({ x: cx + (Math.random() - .5) * 3, y: mid, v: 1 + Math.random() * 2 });
    }
    for (let i = grains.length - 1; i >= 0; i--) { const g = grains[i]; g.y += g.v; g.v += .25; if (g.y > bot - ph * 1.2) grains.splice(i, 1); else ctx.fillRect(g.x, g.y, 1.5, 1.5); }
    ctx.restore();
    ctx.strokeStyle = line; ctx.lineWidth = 1.5; shape(); ctx.stroke();
    ctx.strokeStyle = fg; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - hw - 12, top); ctx.lineTo(cx + hw + 12, top); ctx.moveTo(cx - hw - 12, bot); ctx.lineTo(cx + hw + 12, bot); ctx.stroke();
  };
  const loop = () => {
    if (run) { left = Math.max(0, (endAt - Date.now()) / 1000); lab.textContent = F.fmt(left); if (left <= 0) { run = false; F.wake(false); F.chime('end'); F.notify(L('Time’s up', 'Süre doldu'), ''); } }
    draw(); raf = requestAnimationFrame(loop);
  };
  const reset = () => { run = false; left = total; lab.textContent = F.fmt(total); F.wake(false); };
  const flip = () => {
    F.ac();
    if (left <= 0 || !run) { if (left <= 0) left = total; run = true; endAt = Date.now() + left * 1000; F.wake(true); cv.animate([{ transform: 'rotate(180deg)' }, { transform: 'rotate(360deg)' }], { duration: 600, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
    else { run = false; F.wake(false); }
  };
  cv.onclick = flip;
  st.append(seg, cv, lab, h('div.row.c', h('button.btn.pri', { type: 'button', onclick: flip }, L('Flip / pause', 'Çevir / duraklat')), h('button.btn.ghost', { type: 'button', onclick: reset }, L('Reset', 'Sıfırla'))));
  size(); addEventListener('resize', size); loop();
}, () => [[L('Time you can see', 'Görünen zaman'), L('Digits are abstract. A shrinking pile of sand quietly tells you how much is left without asking you to read.', 'Rakamlar soyuttur. Azalan bir kum yığını, okumanı istemeden ne kadar kaldığını sessizce söyler.')],
  [L('Tip', 'İpucu'), L('Click the glass to flip it. Put it in focus mode and look away.', 'Çevirmek için cama tıkla. Odak moduna al ve bakışını başka yere çevir.')]]);

/* ---------- 20-20-20 ---------- */
F.tool('eye-break', (st) => {
  let phase = 'off', t, cycles = 0;
  const big = h('div.big', '20:00'), lab = h('div.lbl', L('Not running', 'Çalışmıyor'));
  const msg = h('div.mid', { style: { textAlign: 'center', minHeight: '1.1em' } }, '');
  const ring = F.ring('min(360px,74vw)', [lab, big]);
  const btn = h('button.btn.pri.lg', { type: 'button' }, L('Start reminders', 'Hatırlatmaları başlat'));
  const cnt = h('div.note', '');
  const work = () => {
    phase = 'work'; lab.textContent = L('Until next break', 'Sonraki molaya'); msg.textContent = ''; st.style.background = '';
    t = F.timer({ total: 20 * 60, onTick: s => { big.textContent = F.fmt(s); ring.set(1 - s / 1200); }, onEnd: rest }); t.start();
  };
  const rest = () => {
    phase = 'rest'; F.chime('soft'); F.notify(L('Look away', 'Uzağa bak'), L('20 seconds, 20 feet (6 m) away.', '20 saniye, 6 metre uzağa.'));
    lab.textContent = L('Look far away', 'Uzağa bak'); msg.textContent = L('Look at something 6 metres away.', '6 metre uzaktaki bir şeye bak.'); st.style.background = 'var(--acc-soft)';
    t = F.timer({ total: 20, onTick: s => { big.textContent = F.fmt(s); ring.set(1 - s / 20); }, onEnd: () => { cycles++; cnt.textContent = L('Breaks taken today: ', 'Bugün alınan mola: ') + cycles; F.chime('tick'); work(); } }); t.start();
  };
  btn.onclick = () => {
    F.ac(); F.askNotify();
    if (phase === 'off') { work(); btn.textContent = L('Stop', 'Durdur'); }
    else { t.pause(); phase = 'off'; lab.textContent = L('Not running', 'Çalışmıyor'); btn.textContent = L('Start reminders', 'Hatırlatmaları başlat'); st.style.background = ''; msg.textContent = ''; big.textContent = '20:00'; ring.set(0); }
  };
  st.append(ring, msg, btn, cnt, h('div.note', L('Keep this tab open. You’ll get a chime and, if allowed, a notification.', 'Bu sekmeyi açık tut. Bir ses ve izin verirsen bildirim alacaksın.')));
}, () => [[L('Why', 'Neden'), L('Staring at a close screen keeps your focusing muscles tense. Looking far away lets them relax.', 'Yakındaki ekrana bakmak odaklanma kaslarını gergin tutar. Uzağa bakmak onları gevşetir.')],
  [L('Bonus', 'Bonus'), L('Blink slowly a few times during the break. Screens make us blink less.', 'Mola sırasında birkaç kez yavaşça göz kırp. Ekranlar daha az kırpmamıza neden olur.')]]);

/* ---------- Two-Minute Rule ---------- */
F.tool('two-minute', (st) => {
  const list = F.store.get('twomin', []);
  let active = null, t;
  const inp = h('input.inp', { placeholder: L('A tiny task… reply to Ali, water the plant', 'Küçük bir iş… Ali’ye cevap yaz, çiçeği sula') });
  const ul = h('ul.list');
  const big = h('div.big', { style: { fontSize: 'clamp(56px,12vw,110px)' } }, '2:00'), cur = h('div.mid', { style: { textAlign: 'center' } }, L('Pick a task', 'Bir iş seç'));
  const save = () => F.store.set('twomin', list);
  const done = h('div.stat', h('b', '0'), h('span', L('done', 'bitti')));
  const draw = () => {
    ul.innerHTML = '';
    list.forEach(it => ul.append(h('li' + (it.d ? '.done' : ''),
      h('span.t', it.t),
      it.d ? null : h('button.btn.sm' + (active === it ? '.pri' : ''), { type: 'button', onclick: () => go(it) }, active === it ? '…' : L('Go', 'Başla')),
      h('button.btn.sm.ghost', { type: 'button', onclick: () => { it.d = !it.d; if (active === it) stop(); save(); draw(); } }, it.d ? '↺' : '✓'),
      h('button.x', { type: 'button', onclick: () => { list.splice(list.indexOf(it), 1); if (active === it) stop(); save(); draw(); } }, '×'))));
    done.firstChild.textContent = list.filter(i => i.d).length;
  };
  const stop = () => { t && t.pause(); active = null; big.textContent = '2:00'; cur.textContent = L('Pick a task', 'Bir iş seç'); big.style.color = ''; };
  const go = it => {
    F.ac(); t && t.pause(); active = it; cur.textContent = it.t; big.style.color = '';
    t = F.timer({ total: 120, onTick: s => big.textContent = F.fmt(s), onEnd: () => { F.chime('soft'); big.style.color = 'var(--bad)'; big.textContent = '0:00'; cur.textContent = L('Over two minutes — schedule it instead.', 'İki dakikayı geçti — onun yerine planla.'); } });
    t.start(); draw();
  };
  inp.onkeydown = e => { if (e.key === 'Enter' && inp.value.trim()) { list.push({ t: inp.value.trim(), d: false }); inp.value = ''; save(); draw(); } };
  st.append(cur, big, h('div.w100', inp), ul, h('div.row.c', done, h('button.btn.sm.ghost', { type: 'button', onclick: () => { for (let i = list.length - 1; i >= 0; i--) if (list[i].d) list.splice(i, 1); save(); draw(); } }, L('Clear done', 'Bitenleri temizle'))));
  draw();
}, () => [[L('The rule', 'Kural'), L('Anything that takes under two minutes costs more to track than to do. Clear them in one burst.', 'İki dakikadan kısa süren her şeyi takip etmek, yapmaktan daha pahalıdır. Hepsini tek seferde bitir.')],
  [L('Honest timer', 'Dürüst sayaç'), L('If the timer runs out, it wasn’t a two-minute task. Move it to your real list.', 'Süre dolarsa o iki dakikalık bir iş değildi. Gerçek listene taşı.')]]);

/* ---------- Day Progress ---------- */
F.tool('day', (st) => {
  const cfg = F.store.get('day', { s: '09:00', e: '18:00' });
  const rows = h('div.col', { style: { width: '100%', maxWidth: '640px', gap: '22px' } });
  const mk = label => { const pct = h('b', { style: { font: '400 34px var(--serif)', fontVariantNumeric: 'tabular-nums' } }), sub = h('span.mut', { style: { fontSize: '14px' } }), fill = h('div', { style: { height: '100%', background: 'var(--acc)', borderRadius: '9px', width: '0' } });
    rows.append(h('div', h('div.row', { style: { justifyContent: 'space-between', alignItems: 'baseline' } }, h('span.lbl', label), pct), h('div', { style: { height: '8px', background: 'var(--line)', borderRadius: '9px', overflow: 'hidden', margin: '8px 0 6px' } }, fill), sub));
    return (p, s) => { pct.textContent = (p * 100).toFixed(p < .1 ? 2 : 1) + '%'; fill.style.width = p * 100 + '%'; sub.textContent = s; };
  };
  const wd = mk(L('Workday', 'İş günü')), d = mk(L('Today', 'Bugün')), w = mk(L('This week', 'Bu hafta')), m = mk(L('This month', 'Bu ay')), y = mk(L('This year', 'Bu yıl'));
  const left = ms => { const mm = Math.max(0, ms / 60000) | 0; return Math.floor(mm / 60) + L('h ', 's ') + (mm % 60) + L('m left', 'dk kaldı'); };
  const toMin = s => { const [a, b] = s.split(':'); return +a * 60 + +b; };
  const tick = () => {
    const n = new Date(), y0 = new Date(n.getFullYear(), 0, 1), y1 = new Date(n.getFullYear() + 1, 0, 1);
    const d0 = new Date(n.getFullYear(), n.getMonth(), n.getDate()), d1 = new Date(+d0 + 864e5);
    const w0 = new Date(+d0 - ((n.getDay() + 6) % 7) * 864e5), w1 = new Date(+w0 + 7 * 864e5);
    const m0 = new Date(n.getFullYear(), n.getMonth(), 1), m1 = new Date(n.getFullYear(), n.getMonth() + 1, 1);
    const P = (a, b) => Math.max(0, Math.min(1, (n - a) / (b - a)));
    const ws = new Date(+d0 + toMin(cfg.s) * 6e4), we = new Date(+d0 + toMin(cfg.e) * 6e4);
    wd(P(ws, we), n < ws ? L('Not started yet', 'Henüz başlamadı') : n > we ? L('Done for today. Rest.', 'Bugünlük bitti. Dinlen.') : left(we - n));
    d(P(d0, d1), left(d1 - n));
    w(P(w0, w1), Math.ceil((w1 - n) / 864e5) + L(' days left', ' gün kaldı'));
    m(P(m0, m1), Math.ceil((m1 - n) / 864e5) + L(' days left', ' gün kaldı'));
    y(P(y0, y1), Math.ceil((y1 - n) / 864e5) + L(' days left in ', ' gün kaldı · ') + n.getFullYear());
  };
  const ti = k => { const i = h('input.inp', { type: 'time', value: cfg[k], style: { width: '130px' } }); i.onchange = () => { cfg[k] = i.value || cfg[k]; F.store.set('day', cfg); tick(); }; return i; };
  st.append(rows, h('div.row.c', h('label.f', L('Work starts', 'Mesai başı'), ti('s')), h('label.f', L('Work ends', 'Mesai sonu'), ti('e'))));
  tick(); setInterval(tick, 1000);
}, () => [[L('A gentle nudge', 'Nazik bir dürtme'), L('Seeing time as a filling bar makes it feel finite — which it is. Use it to choose, not to panic.', 'Zamanı dolan bir çubuk olarak görmek onu sonlu hissettirir — ki öyledir. Panik için değil, seçim yapmak için kullan.')]]);
})();
