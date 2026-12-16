(() => {
const { h, L } = F;
const spark = (vals, max, hgt = 80, col = 'var(--acc)') => h('div', { style: { display: 'flex', alignItems: 'flex-end', gap: '3px', height: hgt + 'px', width: '100%', maxWidth: '560px' } },
  vals.map(v => h('div', { title: String(v), style: { flex: 1, height: Math.max(2, v / (max || 1) * hgt) + 'px', background: v ? col : 'var(--line)', borderRadius: '3px' } })));
const lastDays = n => [...Array(n)].map((_, i) => F.today(new Date(Date.now() - (n - 1 - i) * 864e5)));

/* ---------- Energy Check-In ---------- */
F.tool('check-in', (st) => {
  const log = F.store.get('checkin', []);
  const save = () => F.store.set('checkin', log.slice(-600));
  let e = 3, m = 3;
  const E = ['🪫', '😴', '😐', '🙂', '⚡'], M = ['😣', '😕', '😶', '😊', '😄'];
  const pick = (arr, get, set) => { const r = h('div.row.c', { style: { gap: '8px' } }); const draw = () => { r.innerHTML = ''; arr.forEach((x, i) => r.append(h('button', { type: 'button', onclick: () => { set(i + 1); draw(); }, style: { fontSize: '30px', width: '54px', height: '54px', borderRadius: '50%', border: '1.5px solid ' + (get() === i + 1 ? 'var(--acc)' : 'var(--line)'), background: get() === i + 1 ? 'var(--acc-soft)' : 'transparent', cursor: 'pointer' } }, x))); }; draw(); return r; };
  const chart = h('div.w100', { style: { maxWidth: '560px' } }), hours = h('div.note');
  const draw = () => {
    chart.innerHTML = ''; const hs = Array(24).fill(0).map(() => []); log.forEach(x => hs[new Date(x.at).getHours()].push(x.e));
    const avg = hs.map(a => a.length ? a.reduce((p, q) => p + q) / a.length : 0);
    chart.append(h('div.lbl', { style: { marginBottom: '8px' } }, L('Average energy by hour', 'Saate göre ortalama enerji')), spark(avg, 5), h('div.row', { style: { justifyContent: 'space-between' } }, h('span.tag', '00'), h('span.tag', '12'), h('span.tag', '23')));
    const best = avg.map((v, i) => [v, i]).filter(x => x[0]).sort((a, b) => b[0] - a[0]).slice(0, 2);
    hours.textContent = best.length ? L('Your best hours so far: ', 'Şimdiye kadarki en iyi saatlerin: ') + best.map(b => String(b[1]).padStart(2, '0') + ':00').join(', ') : L('Check in a few times a day for a week to find your peak hours.', 'En verimli saatlerini bulmak için bir hafta boyunca günde birkaç kez kaydet.');
  };
  const note = h('input.inp', { placeholder: L('What are you doing? (optional)', 'Ne yapıyorsun? (isteğe bağlı)') });
  st.append(h('div.lbl', L('Energy', 'Enerji')), pick(E, () => e, v => e = v), h('div.lbl', L('Mood', 'Ruh hali')), pick(M, () => m, v => m = v), h('div.w100', note),
    F.btn(L('Check in', 'Kaydet'), () => { log.push({ at: Date.now(), e, m, n: note.value.trim() }); note.value = ''; save(); draw(); F.chime('soft'); }, '.pri.lg'), chart, hours,
    h('div.note', log.length + L(' check-ins saved', ' kayıt saklandı')));
  draw();
}, () => [[L('Schedule by energy', 'Enerjiye göre planla'), L('Once you know your peak hours, protect them for deep work. Put meetings and email in the troughs.', 'En verimli saatlerini öğrendiğinde onları derin çalışma için koru. Toplantıları ve e-postayı düşük saatlere koy.')]]);

/* ---------- Water ---------- */
F.tool('water', (st) => {
  const all = F.store.get('water', {}), k = F.today(); let goal = F.store.get('waterGoal', 8);
  all[k] = all[k] || 0; const save = () => F.store.set('water', all);
  const glass = h('div', { style: { position: 'relative', width: 'min(180px,46vw)', height: 'min(260px,66vw)', border: '2px solid var(--fg)', borderTop: 0, borderRadius: '0 0 28px 28px', overflow: 'hidden', clipPath: 'polygon(0 0,100% 0,90% 100%,10% 100%)' } });
  const fill = h('div', { style: { position: 'absolute', left: 0, right: 0, bottom: 0, background: 'linear-gradient(#5aa9ff,#2f6fd6)', transition: 'height .6s cubic-bezier(.2,.8,.2,1)' } });
  glass.append(fill);
  const big = h('div.mid'), days = h('div.w100', { style: { maxWidth: '560px' } });
  const draw = () => {
    fill.style.height = Math.min(100, all[k] / goal * 100) + '%'; big.textContent = all[k] + ' / ' + goal + L(' glasses', ' bardak');
    const ks = lastDays(14); days.innerHTML = ''; days.append(h('div.lbl', { style: { marginBottom: '8px' } }, L('Last 14 days', 'Son 14 gün')), spark(ks.map(x => all[x] || 0), goal, 60, '#3e8bff'));
  };
  st.append(glass, big, h('div.row.c', F.btn('+ ' + L('Glass', 'Bardak'), () => { F.ac(); all[k]++; save(); draw(); F.tone(300 + all[k] * 40, .25, .07); if (all[k] === goal) F.chime('end'); }, '.pri.lg'), F.btn('−', () => { all[k] = Math.max(0, all[k] - 1); save(); draw(); }, '.ghost.lg')),
    h('div.row.c', h('span.lbl', L('Daily goal', 'Günlük hedef')), F.seg([[6, '6'], [8, '8'], [10, '10'], [12, '12']], goal, v => { goal = +v; F.store.set('waterGoal', goal); draw(); })), days);
  draw();
}, () => [[L('Thirst is late', 'Susuzluk geç gelir'), L('Even mild dehydration dulls concentration. Keep a glass on the desk and tap here when you refill it.', 'Hafif susuzluk bile konsantrasyonu köreltir. Masada bir bardak tut ve doldurduğunda buraya dokun.')]]);

/* ---------- Time Audit ---------- */
F.tool('time-audit', (st) => {
  const s = F.store.get('audit', { cats: [[L('Deep work', 'Derin çalışma'), '#FF4A1C'], [L('Meetings', 'Toplantı'), '#3e8bff'], [L('Email & chat', 'E-posta & sohbet'), '#f5c518'], [L('Admin', 'İdari'), '#9a9284'], [L('Break', 'Mola'), '#30a46c'], [L('Distracted', 'Dağınık'), '#e5484d']], days: {} });
  const k = F.today(); const d = s.days[k] = s.days[k] || []; const save = () => F.store.set('audit', s);
  const cur = h('div.mid', { style: { textAlign: 'center' } }), tm = h('div.big', { style: { fontSize: 'clamp(44px,10vw,84px)' } }, '0:00');
  const btns = h('div.grid2', { style: { maxWidth: '620px', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))' } });
  const bar = h('div', { style: { display: 'flex', height: '18px', borderRadius: '9px', overflow: 'hidden', width: '100%', maxWidth: '620px', background: 'var(--line)' } }), legend = h('div.tbar');
  const totals = () => { const t = {}; d.forEach((x, i) => { const end = x.end || (i === d.length - 1 ? Date.now() : d[i + 1].at); t[x.c] = (t[x.c] || 0) + (end - x.at); }); return t; };
  const draw = () => {
    btns.innerHTML = ''; const last = d[d.length - 1], active = last && !last.end ? last.c : -1;
    s.cats.forEach(([n, col], i) => btns.append(h('button', { type: 'button', onclick: () => sw(i), style: { padding: '14px 10px', borderRadius: '14px', border: '1.5px solid ' + (active === i ? col : 'var(--line)'), background: active === i ? col + '22' : 'var(--bg2)', cursor: 'pointer', font: '500 15px var(--sans)', color: 'var(--fg)', display: 'flex', gap: '8px', alignItems: 'center', justifyContent: 'center' } }, h('span', { style: { width: '10px', height: '10px', borderRadius: '50%', background: col } }), n)));
    const t = totals(), sum = Object.values(t).reduce((a, b) => a + b, 0); bar.innerHTML = ''; legend.innerHTML = '';
    s.cats.forEach(([n, col], i) => { if (!t[i]) return; bar.append(h('div', { style: { width: t[i] / sum * 100 + '%', background: col } })); legend.append(h('span.chip', h('span', { style: { display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: col, marginRight: '6px' } }), n + ' · ' + Math.round(t[i] / 6e4) + L('m', 'dk'))); });
    cur.textContent = active >= 0 ? s.cats[active][0] : L('Tap what you’re doing now', 'Şu an ne yaptığına dokun');
  };
  const sw = i => { const last = d[d.length - 1]; if (last && !last.end) { if (last.c === i) { last.end = Date.now(); save(); draw(); return; } last.end = Date.now(); if (last.c === 0) F.logFocus((last.end - last.at) / 6e4); } d.push({ c: i, at: Date.now() }); save(); draw(); F.chime('tick'); };
  setInterval(() => { const last = d[d.length - 1]; tm.textContent = last && !last.end ? F.fmt((Date.now() - last.at) / 1000) : '0:00'; }, 1000);
  setInterval(draw, 30000);
  st.append(cur, tm, btns, bar, legend, F.btn(L('Reset today', 'Bugünü sıfırla'), () => { if (confirm(L('Clear today’s audit?', 'Bugünkü kayıt silinsin mi?'))) { d.length = 0; save(); draw(); } }, '.sm.ghost'));
  draw();
}, () => [[L('The honest pie', 'Dürüst pasta'), L('Most people guess they do three hours of deep work a day. Tracked honestly, it’s often under one.', 'Çoğu kişi günde üç saat derin çalışma yaptığını tahmin eder. Dürüstçe takip edildiğinde genellikle birin altındadır.')]]);

/* ---------- Phone Down ---------- */
F.tool('phone-down', (st) => {
  let t0 = 0, iv, run = false;
  const hist = F.store.get('phoneDown', []);
  const big = h('div.big', '0:00'), lab = h('div.mid', { style: { textAlign: 'center' } }, L('Put your phone face down, out of reach.', 'Telefonunu ters çevir, uzanamayacağın bir yere koy.'));
  const ach = [[5, '🌱'], [15, '🌿'], [30, '🌳'], [60, '🏔'], [120, '🌌']], badge = h('div', { style: { fontSize: '48px', minHeight: '1.2em' } });
  const btn = F.btn(L('Start', 'Başla'), () => {
    F.ac();
    if (!run) { run = true; t0 = Date.now(); btn.textContent = L('I picked it up', 'Elime aldım'); lab.textContent = L('Leave it there. Breathe.', 'Orada bırak. Nefes al.'); F.wake(true);
      iv = setInterval(() => { const m = (Date.now() - t0) / 6e4; big.textContent = F.fmt(m * 60); const a = ach.filter(x => m >= x[0]).pop(); if (a && badge.textContent !== a[1]) { badge.textContent = a[1]; F.chime('soft'); } }, 500); }
    else { run = false; clearInterval(iv); F.wake(false); const m = (Date.now() - t0) / 6e4; hist.push({ d: F.today(), m: Math.round(m) }); F.store.set('phoneDown', hist.slice(-100)); F.logFocus(m); btn.textContent = L('Start again', 'Yeniden başla'); lab.textContent = Math.round(m) + L(' minutes without your phone.', ' dakika telefonsuz.'); drawH(); }
  }, '.pri.lg');
  const stats = h('div.stats');
  const drawH = () => { const best = Math.max(0, ...hist.map(x => x.m)), today = hist.filter(x => x.d === F.today()).reduce((a, x) => a + x.m, 0); F.statRow(stats, [[today + 'm', L('today', 'bugün')], [best + 'm', L('longest', 'en uzun')], [hist.length, L('sessions', 'oturum')]]); };
  st.append(badge, big, lab, btn, stats, h('div.note', ach.map(a => a[1] + ' ' + a[0] + 'm').join('  ·  ')));
  drawH();
}, () => [[L('Out of sight', 'Gözden uzak'), L('Even a silent phone on the desk measurably reduces working memory. Another room is best.', 'Masada sessizde duran bir telefon bile çalışma belleğini ölçülebilir şekilde azaltır. En iyisi başka bir oda.')], [L('Use it on desktop', 'Masaüstünde kullan'), L('Open this page on your computer — the whole point is not touching the phone.', 'Bu sayfayı bilgisayarında aç — bütün mesele telefona dokunmamak.')]]);

/* ---------- Focus Dashboard ---------- */
F.tool('dashboard', (st) => {
  const sk = F.store.get('streak', {}), ks = lastDays(30), mins = ks.map(k => sk[k] || 0);
  const tot = Object.values(sk).reduce((a, b) => a + b, 0), wk = mins.slice(-7).reduce((a, b) => a + b, 0);
  let cur = 0; for (let i = 0; i < 400; i++) { const k = F.today(new Date(Date.now() - i * 864e5)); if (sk[k]) cur++; else if (i) break; }
  const deep = F.store.get('deep', []), forest = F.store.get('forest', []), dist = F.store.get('dist', {}), water = F.store.get('water', {}), good = F.store.get('good', {});
  const tile = (v, l, sub) => h('div.box', { style: { textAlign: 'left' } }, h('div', { style: { font: '400 34px var(--serif)', fontVariantNumeric: 'tabular-nums' } }, v), h('div.tag', l), sub ? h('div.note', { style: { textAlign: 'left', marginTop: '4px', fontSize: '13px' } }, sub) : null);
  const fmtH = m => m >= 60 ? (m / 60).toFixed(1) + 'h' : Math.round(m) + 'm';
  const bests = [['schulte5', L('Schulte 5×5', 'Schulte 5×5'), 's'], ['reaction', L('Reaction', 'Tepki'), 'ms'], ['echo', L('Echo', 'Yankı'), ''], ['math', L('Math sprint', 'Matematik'), ''], ['span', L('Digit span', 'Rakam dizisi'), ''], ['pursuit', L('Pursuit', 'Takip'), '%']].map(([k, n, u]) => [n, F.store.get('best:' + k, null), u]).filter(x => x[1] != null);
  st.style.alignItems = 'stretch';
  st.append(
    h('div.grid2', { style: { gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,150px),1fr))' } },
      tile(fmtH(wk), L('focus this week', 'bu hafta odak')), tile(cur, L('day streak', 'günlük seri')), tile(fmtH(tot), L('all-time focus', 'toplam odak')),
      tile(forest.filter(f => f.ok).length + ' 🌳', L('trees grown', 'büyüyen ağaç')), tile(deep.length, L('deep sessions', 'derin oturum'), deep.length ? '★ ' + (deep.reduce((a, x) => a + x.r, 0) / deep.length).toFixed(1) : ''),
      tile((dist[F.today()] ? dist[F.today()].n.length : 0), L('distractions today', 'bugünkü dağılma')), tile((water[F.today()] || 0) + ' 💧', L('glasses today', 'bugünkü bardak')),
      tile(Object.values(good).filter(x => x.some(Boolean)).length, L('gratitude days', 'şükran günü'))),
    h('div.box', h('div.lbl', { style: { marginBottom: '10px' } }, L('Focus minutes · last 30 days', 'Odak dakikaları · son 30 gün')), spark(mins, Math.max(...mins, 30), 100), h('div.row', { style: { justifyContent: 'space-between' } }, h('span.tag', ks[0].slice(5)), h('span.tag', L('today', 'bugün')))),
    bests.length ? h('div.box', h('div.lbl', { style: { marginBottom: '10px' } }, L('Personal bests', 'Kişisel rekorlar')), h('div.tbar', { style: { justifyContent: 'flex-start' } }, bests.map(([n, v, u]) => h('span.chip', n + ' · ' + v + u)))) : null,
    h('div.row.c', F.btn(L('Export all my data', 'Tüm verilerimi dışa aktar'), () => { const o = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('fx:')) o[k] = localStorage.getItem(k); } } catch (e) {} const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(o, null, 1)], { type: 'application/json' })), download: 'argun-focus-' + F.today() + '.json' }); a.click(); }, '.sm'),
      F.btn(L('Erase everything', 'Her şeyi sil'), () => { if (!confirm(L('Delete all Argun Focus data in this browser? This cannot be undone.', 'Bu tarayıcıdaki tüm Argun Focus verileri silinsin mi? Geri alınamaz.'))) return; try { Object.keys(localStorage).filter(k => k.startsWith('fx:')).forEach(k => localStorage.removeItem(k)); } catch (e) {} location.reload(); }, '.sm.ghost')));
}, () => [[L('All local', 'Tamamen yerel'), L('These numbers come from your own browser. Export them as a file to back them up or move them to another device.', 'Bu sayılar kendi tarayıcından gelir. Yedeklemek ya da başka cihaza taşımak için dosya olarak dışa aktar.')]]);

/* ---------- Caffeine Curve ---------- */
F.tool('caffeine', (st) => {
  const s = F.store.get('caff', { log: [], bed: '23:00' });
  const save = () => F.store.set('caff', s);
  const D = [[L('Espresso', 'Espresso'), 63], [L('Filter coffee', 'Filtre kahve'), 95], [L('Turkish coffee', 'Türk kahvesi'), 60], [L('Black tea', 'Siyah çay'), 45], [L('Green tea', 'Yeşil çay'), 30], [L('Energy drink', 'Enerji içeceği'), 80], [L('Cola', 'Kola'), 34]];
  const HL = 5 * 3600e3;
  const level = t => s.log.reduce((a, x) => t < x.at ? a : a + x.mg * Math.pow(.5, (t - x.at) / HL), 0);
  const cv = h('canvas', { style: { width: '100%', maxWidth: '640px', height: '200px' } });
  const now = h('div.mid'), bedL = h('div.note');
  const draw = () => {
    s.log = s.log.filter(x => Date.now() - x.at < 48 * 3600e3);
    const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1; cv.width = r.width * d; cv.height = r.height * d; const x = cv.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0);
    const W = r.width, H = r.height, t0 = new Date(); t0.setHours(6, 0, 0, 0); const span = 24 * 3600e3, pts = [];
    for (let i = 0; i <= 120; i++) { const t = +t0 + span * i / 120; pts.push([i / 120 * W, level(t)]); }
    const mx = Math.max(200, ...pts.map(p => p[1]));
    x.clearRect(0, 0, W, H); x.strokeStyle = F.css('--line'); x.setLineDash([4, 4]); const y50 = H - 50 / mx * (H - 20); x.beginPath(); x.moveTo(0, y50); x.lineTo(W, y50); x.stroke(); x.setLineDash([]);
    x.fillStyle = F.css('--acc-soft'); x.strokeStyle = F.css('--acc'); x.lineWidth = 2; x.beginPath(); x.moveTo(0, H); pts.forEach(([px, v]) => x.lineTo(px, H - v / mx * (H - 20))); x.lineTo(W, H); x.fill(); x.beginPath(); pts.forEach(([px, v], i) => i ? x.lineTo(px, H - v / mx * (H - 20)) : x.moveTo(px, H - v / mx * (H - 20))); x.stroke();
    const nx = (Date.now() - t0) / span * W; x.fillStyle = F.css('--fg'); x.fillRect(nx, 0, 1.5, H);
    const [bh, bm] = s.bed.split(':').map(Number), bed = new Date(); bed.setHours(bh, bm, 0, 0); if (bh < 6) bed.setDate(bed.getDate() + 1);
    const bx = (bed - t0) / span * W; x.fillStyle = '#3e8bff'; x.fillRect(bx, 0, 1.5, H); x.font = '11px ' + F.css('--mono'); x.fillText('🛏', Math.min(W - 16, bx + 4), 14); x.fillStyle = F.css('--mut'); x.fillText('50mg', 4, y50 - 4);
    const nl = level(Date.now()), bl = level(+bed);
    now.textContent = Math.round(nl) + L(' mg in your system now', ' mg şu an vücudunda');
    bedL.textContent = L('At bedtime: ', 'Yatma saatinde: ') + Math.round(bl) + ' mg' + (bl > 50 ? L(' — may affect your sleep.', ' — uykunu etkileyebilir.') : L(' — you’re fine.', ' — sorun yok.'));
    bedL.style.color = bl > 50 ? 'var(--bad)' : '';
  };
  const bed = h('input.inp', { type: 'time', value: s.bed, style: { width: '130px' } }); bed.onchange = () => { s.bed = bed.value || '23:00'; save(); draw(); };
  st.append(now, cv, bedL, h('div.tbar', D.map(([n, mg]) => h('button.chip', { type: 'button', onclick: () => { s.log.push({ at: Date.now(), mg }); save(); draw(); F.chime('tick'); } }, '+ ' + n + ' · ' + mg + 'mg'))),
    h('div.row.c', h('label.f', L('Bedtime', 'Yatma saati'), bed), F.btn(L('Undo last', 'Sonuncuyu geri al'), () => { s.log.pop(); save(); draw(); }, '.sm.ghost')));
  addEventListener('resize', draw); setInterval(draw, 60000); draw();
}, () => [[L('Half-life', 'Yarı ömür'), L('Caffeine’s half-life is around five hours. A 4pm coffee is still half there at 9pm. Amounts are typical averages, not medical advice.', 'Kafeinin yarı ömrü yaklaşık beş saattir. Saat 16’daki kahve, 21’de hâlâ yarı yarıya oradadır. Miktarlar tipik ortalamalardır, tıbbi tavsiye değildir.')]]);

/* ---------- Done List ---------- */
F.tool('done-list', (st) => {
  const all = F.store.get('donelist', {}), k = F.today(); const d = all[k] = all[k] || [];
  const save = () => F.store.set('donelist', all);
  const ul = h('ul.list'), big = h('div.big', { style: { fontSize: 'clamp(64px,14vw,120px)' } });
  const draw = () => { big.textContent = d.length; ul.innerHTML = ''; d.slice().reverse().forEach((x, ri) => ul.append(h('li', h('span.mono', { style: { color: 'var(--acc)', fontSize: '12px' } }, F.hm(new Date(x.at))), h('span.t', x.t), h('button.x', { type: 'button', onclick: () => { d.splice(d.length - 1 - ri, 1); save(); draw(); } }, '×')))); };
  const inp = h('input.inp', { placeholder: L('I just finished… (Enter)', 'Az önce bitirdim… (Enter)'), enterkeyhint: 'done', style: { fontSize: '18px' } });
  inp.onkeydown = e => { if (e.key === 'Enter' && inp.value.trim()) { d.push({ at: Date.now(), t: inp.value.trim() }); inp.value = ''; save(); draw(); F.chime('soft'); } };
  const wk = lastDays(7).map(x => (all[x] || []).length);
  st.append(big, h('div.lbl', L('things done today', 'bugün biten şey')), h('div.w100', inp), ul, h('div.w100', { style: { maxWidth: '560px' } }, h('div.lbl', { style: { margin: '14px 0 8px' } }, L('This week', 'Bu hafta') + ' · ' + wk.reduce((a, b) => a + b, 0)), spark(wk, Math.max(...wk, 5), 50)));
  draw();
}, () => [[L('Evidence of progress', 'İlerlemenin kanıtı'), L('A to-do list only ever shows what’s left. A done list shows what you actually did — including all the unplanned things.', 'Yapılacaklar listesi hep kalanı gösterir. Bitti listesi gerçekten yaptıklarını gösterir — planlanmamış her şey dahil.')]]);

/* ---------- Sleep Log ---------- */
F.tool('sleep', (st) => {
  const all = F.store.get('sleep', {}), k = F.today();
  const e = all[k] || { b: '23:30', w: '07:30', q: 3 };
  const save = () => { all[k] = e; F.store.set('sleep', all); draw(); };
  const dur = x => { const [bh, bm] = x.b.split(':').map(Number), [wh, wm] = x.w.split(':').map(Number); let m = wh * 60 + wm - (bh * 60 + bm); if (m < 0) m += 1440; return m / 60; };
  const b = h('input.inp', { type: 'time', value: e.b, style: { width: '130px' } }), w = h('input.inp', { type: 'time', value: e.w, style: { width: '130px' } });
  b.onchange = () => { e.b = b.value; save(); }; w.onchange = () => { e.w = w.value; save(); };
  const q = h('div.row.c', { style: { gap: '6px' } });
  const big = h('div.big', { style: { fontSize: 'clamp(56px,12vw,104px)' } }), chart = h('div.w100', { style: { maxWidth: '560px' } }), avg = h('div.note');
  const draw = () => {
    big.textContent = dur(e).toFixed(1) + 'h'; q.innerHTML = '';
    ['😫', '😕', '😐', '🙂', '😴'].forEach((x, i) => q.append(h('button', { type: 'button', onclick: () => { e.q = i + 1; save(); }, style: { fontSize: '28px', width: '50px', height: '50px', borderRadius: '50%', border: '1.5px solid ' + (e.q === i + 1 ? 'var(--acc)' : 'var(--line)'), background: e.q === i + 1 ? 'var(--acc-soft)' : 'transparent', cursor: 'pointer' } }, x)));
    const ks = lastDays(14), v = ks.map(x => all[x] ? dur(all[x]) : 0), got = v.filter(Boolean);
    chart.innerHTML = ''; chart.append(h('div.lbl', { style: { marginBottom: '8px' } }, L('Last 14 nights', 'Son 14 gece')), spark(v, 10, 70, '#8a7dff'));
    avg.textContent = got.length ? L('Average: ', 'Ortalama: ') + (got.reduce((a, c) => a + c) / got.length).toFixed(1) + 'h · ' + L('most adults need 7–9h.', 'çoğu yetişkinin 7–9 saate ihtiyacı var.') : '';
  };
  st.append(h('div.lbl', L('Last night', 'Dün gece')), big, h('div.row.c', h('label.f', L('Went to bed', 'Yattım'), b), h('label.f', L('Woke up', 'Uyandım'), w)), h('div.lbl', L('How did you sleep?', 'Nasıl uyudun?')), q, F.btn(L('Save', 'Kaydet'), () => { save(); F.chime('soft'); }, '.pri'), chart, avg);
  draw();
}, () => [[L('Focus starts the night before', 'Odak bir önceki gece başlar'), L('One short night costs more attention than any app can give back. Log it each morning — it takes ten seconds.', 'Tek bir kısa gece, hiçbir uygulamanın geri veremeyeceği kadar dikkate mal olur. Her sabah kaydet — on saniye sürer.')]]);
})();
