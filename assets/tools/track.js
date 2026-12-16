(() => {
const { h, L } = F;

/* ---------- Distraction Tally ---------- */
F.tool('distractions', (st) => {
  const all = F.store.get('dist', {}), key = F.today();
  const day = all[key] = all[key] || { n: [], park: [] };
  const save = () => F.store.set('dist', all);
  const big = h('div.big', String(day.n.length));
  const tap = h('button', { type: 'button', style: { width: 'min(240px,60vw)', aspectRatio: '1', borderRadius: '50%', border: '1px solid var(--line2)', background: 'radial-gradient(circle at 50% 40%,var(--card),var(--bg2))', cursor: 'pointer', display: 'grid', placeItems: 'center', transition: 'transform .12s' } },
    h('div', big, h('div.lbl', L('times today', 'kez bugün'))));
  const hours = h('div', { style: { display: 'flex', alignItems: 'flex-end', gap: '3px', height: '60px', width: '100%', maxWidth: '560px' } });
  const park = h('input.inp', { placeholder: L('What pulled you away? Park it here (optional)', 'Seni ne çekti? Buraya park et (isteğe bağlı)') });
  const ul = h('ul.list');
  const draw = () => {
    big.textContent = day.n.length;
    const c = Array(24).fill(0); day.n.forEach(t => c[new Date(t).getHours()]++); const mx = Math.max(1, ...c);
    hours.innerHTML = ''; c.forEach((v, i) => hours.append(h('div', { title: i + ':00 · ' + v, style: { flex: 1, height: Math.max(2, v / mx * 60) + 'px', background: v ? 'var(--acc)' : 'var(--line)', borderRadius: '3px' } })));
    ul.innerHTML = ''; day.park.slice().reverse().forEach(p => ul.append(h('li', h('span.mono.mut', { style: { fontSize: '12px' } }, F.hm(new Date(p.at))), h('span.t', p.t), h('button.x', { type: 'button', onclick: () => { day.park.splice(day.park.indexOf(p), 1); save(); draw(); } }, '×'))));
  };
  const hit = () => { day.n.push(Date.now()); save(); draw(); F.tone(260, .3, .08, 'triangle'); tap.style.transform = 'scale(.94)'; setTimeout(() => tap.style.transform = '', 120); park.focus(); };
  tap.onclick = hit;
  park.onkeydown = e => { if (e.key === 'Enter' && park.value.trim()) { day.park.push({ at: Date.now(), t: park.value.trim() }); park.value = ''; save(); draw(); park.blur(); } };
  const week = () => { let s = 0; for (let i = 1; i <= 7; i++) { const k = F.today(new Date(Date.now() - i * 864e5)); s += all[k] ? all[k].n.length : 0; } return s / 7; };
  st.append(tap, h('div.note', L('Daily average over the last week: ', 'Son haftanın günlük ortalaması: ') + week().toFixed(1)), hours, h('div.row', { style: { width: '100%', maxWidth: '560px', justifyContent: 'space-between' } }, h('span.tag', '00'), h('span.tag', '12'), h('span.tag', '23')), h('div.w100', park), ul,
    h('button.btn.sm.ghost', { type: 'button', onclick: () => { if (day.n.length) { day.n.pop(); save(); draw(); } } }, L('Undo last tap', 'Son dokunuşu geri al')));
  draw();
}, () => [[L('Awareness first', 'Önce farkındalık'), L('You can’t fix what you don’t notice. Counting, without judgement, tends to bring the number down on its own.', 'Fark etmediğin şeyi düzeltemezsin. Yargılamadan saymak, sayıyı genellikle kendiliğinden düşürür.')],
  [L('Parking lot', 'Park yeri'), L('If the distraction was a real task, park it. You can deal with it later — on purpose.', 'Dikkat dağıtıcı gerçek bir işse park et. Sonra ilgilenebilirsin — bilerek.')]]);

/* ---------- Tab Guard ---------- */
F.tool('tab-guard', (st) => {
  let run = false, t0 = 0, leaves = [], awayAt = 0, iv;
  const big = h('div.big', '0:00'), lab = h('div.lbl', L('Session not started', 'Oturum başlamadı'));
  const stats = h('div.stats');
  const ul = h('ul.list');
  const btn = h('button.btn.pri.lg', { type: 'button' }, L('Start session', 'Oturumu başlat'));
  const away = () => leaves.reduce((a, l) => a + ((l.back || Date.now()) - l.at), 0);
  const draw = () => {
    const el = run ? Date.now() - t0 : (t0 ? draw.end - t0 : 0), aw = away(), pure = el ? Math.max(0, 100 - aw / el * 100) : 100;
    big.textContent = F.fmt(el / 1000);
    stats.innerHTML = '';
    [[leaves.length, L('times you left', 'ayrılış')], [F.fmt(aw / 1000), L('time away', 'uzakta geçen')], [pure.toFixed(0) + '%', L('focus purity', 'odak saflığı')]].forEach(([v, l]) => stats.append(h('div.stat', h('b', v), h('span', l))));
    ul.innerHTML = ''; leaves.slice().reverse().forEach(l => ul.append(h('li', h('span.mono', { style: { color: 'var(--acc)', fontSize: '13px' } }, F.hm(new Date(l.at))), h('span.t', L('Left the tab', 'Sekmeden ayrıldın')), h('span.mono.mut', l.back ? F.fmt((l.back - l.at) / 1000) : '…'))));
  };
  document.addEventListener('visibilitychange', () => {
    if (!run) return;
    if (document.hidden) leaves.push({ at: Date.now() });
    else { const l = leaves[leaves.length - 1]; if (l && !l.back) { l.back = Date.now(); const s = (l.back - l.at) / 1000; lab.textContent = s > 3 ? L('Welcome back. You were gone ', 'Tekrar hoş geldin. ') + F.fmt(s) + L('.', ' uzaktaydın.') : L('In session', 'Oturumda'); F.chime('soft'); } }
    draw();
  });
  btn.onclick = () => {
    if (!run) { run = true; t0 = Date.now(); leaves = []; lab.textContent = L('In session — stay on this tab', 'Oturumda — bu sekmede kal'); btn.textContent = L('End session', 'Oturumu bitir'); iv = setInterval(draw, 1000); F.wake(true); }
    else { run = false; draw.end = Date.now(); clearInterval(iv); F.wake(false); F.logFocus((draw.end - t0 - away()) / 60000); lab.textContent = L('Session ended', 'Oturum bitti'); btn.textContent = L('Start again', 'Yeniden başlat'); }
    draw();
  };
  st.append(lab, big, stats, btn, ul, h('div.note', L('Work in another window? Keep this tab visible beside it. Switching tabs or minimising counts as leaving.', 'Başka pencerede mi çalışıyorsun? Bu sekmeyi yanında görünür tut. Sekme değiştirmek veya küçültmek ayrılış sayılır.')));
  draw();
}, () => [[L('The honest mirror', 'Dürüst ayna'), L('Most tab switches are reflexes, not decisions. Seeing the count makes the reflex visible.', 'Çoğu sekme değişikliği karar değil reflekstir. Sayıyı görmek refleksi görünür kılar.')],
  [L('Best with', 'En iyi kullanım'), L('Pair it with the Zen Writer or Speed Reader — tools that live in this tab.', 'Zen Yazıcı ya da Hızlı Okuyucu ile birlikte kullan — bu sekmede yaşayan araçlar.')]]);

/* ---------- Focus Streak ---------- */
F.tool('streak', (st) => {
  const s = F.store.get('streak', {});
  const save = () => F.store.set('streak', s);
  const WEEKS = 26;
  const grid = h('div', { style: { display: 'grid', gridAutoFlow: 'column', gridTemplateRows: 'repeat(7,1fr)', gap: '4px', overflowX: 'auto', maxWidth: '100%', padding: '4px' } });
  const stats = h('div.stats');
  const lvl = m => !m ? 0 : m < 25 ? 1 : m < 60 ? 2 : m < 120 ? 3 : 4;
  const col = ['var(--line)', 'color-mix(in srgb,var(--acc) 30%,var(--line))', 'color-mix(in srgb,var(--acc) 55%,var(--line))', 'color-mix(in srgb,var(--acc) 80%,var(--line))', 'var(--acc)'];
  const draw = () => {
    grid.innerHTML = '';
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const start = new Date(+today - ((today.getDay() + 6) % 7) * 864e5 - (WEEKS - 1) * 7 * 864e5);
    for (let i = 0; i < WEEKS * 7; i++) {
      const d = new Date(+start + i * 864e5); d.setHours(12); const k = F.today(d), m = s[k] || 0, fut = d > new Date();
      grid.append(h('button', { type: 'button', title: k + ' · ' + Math.round(m) + L(' min', ' dk'), disabled: fut, style: { width: '16px', height: '16px', borderRadius: '4px', border: k === F.today() ? '1px solid var(--fg)' : 0, background: fut ? 'transparent' : col[lvl(m)], cursor: fut ? 'default' : 'pointer', padding: 0 },
        onclick: () => { const steps = [0, 15, 45, 90, 150]; const cur = lvl(m); s[k] = steps[(cur + 1) % 5]; if (!s[k]) delete s[k]; save(); draw(); } }));
    }
    // streaks
    let cur = 0, bestS = 0, run = 0, total = 0, days = 0;
    for (let i = 0; i < 400; i++) { const k = F.today(new Date(Date.now() - i * 864e5)); if (s[k]) cur++; else if (i > 0 || s[k]) break; else continue; }
    Object.keys(s).sort().reduce((prev, k) => { const d = new Date(k + 'T12:00'); run = prev && (d - prev) < 1.5 * 864e5 ? run + 1 : 1; bestS = Math.max(bestS, run); total += s[k]; days++; return d; }, null);
    stats.innerHTML = '';
    [[cur, L('day streak', 'günlük seri')], [bestS, L('best streak', 'en iyi seri')], [Math.round(total / 60) + 'h', L('total focus', 'toplam odak')], [days, L('focused days', 'odaklı gün')]].forEach(([v, l]) => stats.append(h('div.stat', h('b', v), h('span', l))));
  };
  const legend = h('div.row.c', { style: { gap: '6px', fontSize: '12px' } }, h('span.mut', L('Less', 'Az')), col.map(c => h('span', { style: { width: '12px', height: '12px', borderRadius: '3px', background: c } })), h('span.mut', L('More', 'Çok')));
  st.append(stats, grid, legend, h('div.note', L('Pomodoro, Deep Work, Flow, The One Thing and Tab Guard log minutes here automatically. Click any day to set it by hand.', 'Pomodoro, Derin Çalışma, Akış, Tek Şey ve Sekme Bekçisi dakikaları buraya otomatik kaydeder. Elle ayarlamak için herhangi bir güne tıkla.')));
  draw();
}, () => [[L('Don’t break the chain', 'Zinciri kırma'), L('A small focused session every day beats a heroic one every week. The chain becomes its own motivation.', 'Her gün küçük bir odak oturumu, her hafta bir kahramanlık oturumundan iyidir. Zincir kendi motivasyonuna dönüşür.')],
  [L('Missed a day?', 'Bir günü mü kaçırdın?'), L('Never miss twice. That is the whole rule.', 'Asla iki kez kaçırma. Bütün kural bu.')]]);
})();
