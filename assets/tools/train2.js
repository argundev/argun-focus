(() => {
const { h, L } = F;
const cell = (extra = {}, txt) => { const b = h('button', Object.assign({ type: 'button' }, extra, { style: Object.assign({ border: '1px solid var(--line)', borderRadius: '12px', background: 'var(--bg2)', cursor: 'pointer', color: 'var(--fg)', font: '400 22px var(--serif)', transition: 'background .15s, transform .1s', touchAction: 'manipulation' }, extra.style || {}) })); if (txt != null) b.textContent = txt; return b; };
const gridBox = (n, w = 'min(420px,88vw)') => h('div', { style: { display: 'grid', gridTemplateColumns: `repeat(${n},1fr)`, gap: '8px', width: w, aspectRatio: '1' } });

/* ---------- Echo (sequence memory) ---------- */
F.tool('echo', (st) => {
  const cols = ['#FF4A1C', '#3e8bff', '#30a46c', '#f5c518'], notes = [330, 392, 494, 587];
  let seq = [], k = 0, busy = true;
  const pads = cols.map((c, i) => cell({ style: { background: c, opacity: .35, borderRadius: i === 0 ? '100% 12px 12px 12px' : i === 1 ? '12px 100% 12px 12px' : i === 2 ? '12px 12px 12px 100%' : '12px 12px 100% 12px' }, onpointerdown: () => press(i) }));
  const g = h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', width: 'min(340px,80vw)', aspectRatio: '1' } }, pads);
  const lab = h('div.mid'), best = h('div.note');
  const flash = async i => { pads[i].style.opacity = 1; F.tone(notes[i], .35, .12); await F.sleep(380); pads[i].style.opacity = .35; await F.sleep(140); };
  const play = async () => { busy = true; lab.textContent = L('Watch', 'İzle') + ' · ' + seq.length; await F.sleep(500); for (const i of seq) await flash(i); busy = false; k = 0; lab.textContent = L('Your turn', 'Sıra sende'); };
  const press = async i => {
    if (busy) return; F.ac(); flash(i);
    if (i !== seq[k]) { busy = true; F.chime('bad'); const b = F.best('echo', seq.length - 1, false); lab.textContent = L('Score: ', 'Skor: ') + (seq.length - 1); best.textContent = L('Best: ', 'En iyi: ') + b; start.classList.remove('hide'); return; }
    if (++k === seq.length) { seq.push(Math.random() * 4 | 0); setTimeout(play, 600); }
  };
  const start = F.btn(L('Start', 'Başla'), () => { F.ac(); start.classList.add('hide'); seq = [Math.random() * 4 | 0]; play(); }, '.pri.lg');
  st.append(lab, g, start, best); best.textContent = F.best('echo') ? L('Best: ', 'En iyi: ') + F.best('echo') : '';
}, () => [[L('Chunk it', 'Grupla'), L('Past seven, group the sequence into little melodies or patterns. Memory loves chunks.', 'Yediden sonra diziyi küçük melodilere ya da desenlere grupla. Hafıza grupları sever.')]]);

/* ---------- Memory Pairs ---------- */
F.tool('pairs', (st) => {
  const E = ['🌙', '🌿', '🔥', '🌊', '⭐', '🍋', '🪐', '🌸', '🍄', '🐚', '❄️', '🎈'];
  let n = 4, open = [], moves = 0, found = 0, t0 = 0, lock = false;
  const box = h('div'), info = h('div.stats');
  const build = () => {
    const k = n * n / 2, deck = F.shuffle(E.slice(0, k).concat(E.slice(0, k)));
    open = []; moves = 0; found = 0; t0 = 0; box.innerHTML = '';
    const g = gridBox(n, n > 4 ? 'min(460px,90vw)' : 'min(400px,86vw)'); box.append(g);
    deck.forEach(e => { const c = cell({ style: { fontSize: n > 4 ? '26px' : '34px' } }); c.dataset.e = e; c.textContent = '';
      c.onclick = () => {
        if (lock || c.dataset.done || open.includes(c)) return; if (!t0) t0 = Date.now(); F.ac(); F.tone(600, .05, .04);
        c.textContent = e; c.style.background = 'var(--card)'; c.style.transform = 'scale(1.04)'; open.push(c);
        if (open.length === 2) { moves++; const [a, b] = open;
          if (a.dataset.e === b.dataset.e) { a.dataset.done = b.dataset.done = 1; a.style.borderColor = b.style.borderColor = 'var(--acc)'; open = []; found++; F.chime('soft');
            if (found === n * n / 2) { const s = Math.round((Date.now() - t0) / 1000); const bb = F.best('pairs' + n, moves); F.chime('end'); F.statRow(info, [[moves, L('moves', 'hamle')], [F.fmt(s), L('time', 'süre')], [bb, L('best moves', 'en az hamle')]]); } }
          else { lock = true; setTimeout(() => { [a, b].forEach(x => { x.textContent = ''; x.style.background = 'var(--bg2)'; x.style.transform = ''; }); open = []; lock = false; }, 700); } }
        if (found < n * n / 2) F.statRow(info, [[moves, L('moves', 'hamle')], [found + '/' + n * n / 2, L('pairs', 'eş')]]);
      }; g.append(c); });
    F.statRow(info, [[0, L('moves', 'hamle')], ['0/' + n * n / 2, L('pairs', 'eş')]]);
  };
  st.append(F.seg([[4, '4×4'], [6, '6×6']], n, v => { n = +v; build(); }), box, info, F.btn(L('New game', 'Yeni oyun'), build, '.ghost'));
  build();
}, () => [[L('Strategy', 'Strateji'), L('Flip systematically, row by row, and say the symbols to yourself. Location memory gets better with a story.', 'Sistemli çevir, sıra sıra, ve sembolleri kendine söyle. Konum hafızası bir hikâyeyle güçlenir.')]]);

/* ---------- Number Flash ---------- */
F.tool('number-flash', (st) => {
  let lvl = 4, strikes = 0, next = 1, busy = false;
  const g = gridBox(5, 'min(420px,88vw)'), lab = h('div.mid'), info = h('div.note');
  const cells = [...Array(25)].map(() => cell()); cells.forEach(c => g.append(c));
  const round = async () => {
    busy = true; next = 1; cells.forEach(c => { c.textContent = ''; c.style.background = 'var(--bg2)'; c.dataset.v = ''; c.style.visibility = 'visible'; });
    const pos = F.shuffle([...Array(25).keys()]).slice(0, lvl);
    pos.forEach((p, i) => { cells[p].textContent = i + 1; cells[p].dataset.v = i + 1; });
    lab.textContent = lvl + L(' numbers', ' sayı') + ' · ' + '♥'.repeat(3 - strikes);
    await F.sleep(Math.max(700, 2200 - lvl * 110));
    cells.forEach(c => { if (c.dataset.v) { c.textContent = ''; c.style.background = 'var(--fg)'; } }); busy = false;
  };
  cells.forEach(c => c.onclick = () => {
    if (busy || !c.dataset.v) return; F.ac();
    if (+c.dataset.v === next) { c.style.visibility = 'hidden'; F.tone(400 + next * 40, .12, .06); next++; if (next > lvl) { lvl++; F.chime('soft'); setTimeout(round, 500); } }
    else { strikes++; F.chime('bad'); cells.forEach(x => { if (x.dataset.v) { x.textContent = x.dataset.v; x.style.background = 'var(--bg2)'; } }); busy = true;
      if (strikes >= 3) { const b = F.best('flash', lvl - 1, false); lab.textContent = L('Reached ', 'Ulaşılan: ') + (lvl - 1); info.textContent = L('Best: ', 'En iyi: ') + b; start.classList.remove('hide'); } else setTimeout(round, 1300); }
  });
  const start = F.btn(L('Start', 'Başla'), () => { lvl = 4; strikes = 0; start.classList.add('hide'); round(); }, '.pri.lg');
  st.append(lab, g, start, info);
}, () => [[L('Flash memory', 'Anlık hafıza'), L('The numbers vanish fast. Instead of reading them, try to take a mental photograph of the whole grid.', 'Sayılar hızla kaybolur. Okumak yerine tüm tablonun zihinsel fotoğrafını çekmeyi dene.')]]);

/* ---------- Go / No-Go ---------- */
F.tool('go-no-go', (st) => {
  let trials = 0, hits = 0, miss = 0, fa = 0, rts = [], cur = null, t0 = 0, to, run = false;
  const N = 30;
  const dot = h('button', { type: 'button', style: { width: 'min(220px,56vw)', aspectRatio: '1', borderRadius: '50%', border: '1px solid var(--line2)', background: 'var(--bg2)', cursor: 'pointer', touchAction: 'manipulation' } });
  const lab = h('div.lbl', L('Tap on GREEN. Do nothing on RED.', 'YEŞİLDE dokun. KIRMIZIDA hiçbir şey yapma.')), stats = h('div.stats');
  const show = () => {
    if (trials >= N) return end(); trials++;
    cur = Math.random() < .72 ? 'go' : 'no'; dot.style.background = cur === 'go' ? '#30a46c' : '#e5484d'; t0 = performance.now();
    to = setTimeout(() => { if (cur === 'go') miss++; gap(); }, 800);
  };
  const gap = () => { cur = null; dot.style.background = 'var(--bg2)'; setTimeout(show, F.rand(450, 1100)); };
  const tap = () => { if (!run) return; if (!cur) return; clearTimeout(to); if (cur === 'go') { hits++; rts.push(performance.now() - t0); F.tone(800, .05, .05); } else { fa++; F.chime('bad'); dot.animate([{ transform: 'scale(.92)' }, { transform: 'none' }], { duration: 200 }); } gap(); };
  dot.onpointerdown = tap; F.key(e => { if (e.code === 'Space') { e.preventDefault(); tap(); } });
  const end = () => { run = false; cur = null; const avg = rts.length ? Math.round(rts.reduce((a, b) => a + b) / rts.length) : 0; F.statRow(stats, [[hits, L('hits', 'isabet')], [fa, L('false taps', 'yanlış dokunuş')], [miss, L('missed', 'kaçan')], [avg + 'ms', L('avg', 'ort.')]]); F.chime('end'); start.classList.remove('hide'); };
  const start = F.btn(L('Start · 30 trials', 'Başla · 30 deneme'), () => { F.ac(); trials = hits = miss = fa = 0; rts = []; run = true; stats.innerHTML = ''; start.classList.add('hide'); setTimeout(show, 800); }, '.pri.lg');
  st.append(lab, dot, start, stats);
}, () => [[L('Inhibition', 'Bastırma'), L('Green is frequent, so tapping becomes automatic. The skill is catching yourself on red — the same skill that stops you opening a new tab.', 'Yeşil sık olduğundan dokunmak otomatikleşir. Asıl beceri kırmızıda kendini tutmaktır — yeni sekme açmanı engelleyen beceriyle aynı.')]]);

/* ---------- Flanker ---------- */
F.tool('flanker', (st) => {
  const N = 24; let k = 0, ok = 0, rt = { c: [], i: [] }, cur, t0, run = false;
  const arr = h('div', { style: { font: '400 clamp(44px,11vw,84px)/1 var(--mono)', letterSpacing: '.06em', minHeight: '1.2em' } });
  const stats = h('div.stats'), info = h('div.lbl', L('Which way does the MIDDLE arrow point?', 'ORTADAKİ ok hangi yönü gösteriyor?'));
  const next = () => { if (k >= N) return end(); const d = Math.random() < .5 ? '←' : '→', con = Math.random() < .5, o = con ? d : (d === '←' ? '→' : '←'); cur = { d, con }; arr.textContent = o + o + d + o + o; t0 = performance.now(); info.textContent = (k + 1) + ' / ' + N; };
  const ans = d => { if (!run) return; const ms = performance.now() - t0; k++; if (d === cur.d) { ok++; rt[cur.con ? 'c' : 'i'].push(ms); F.tone(700, .05, .04); } else F.chime('bad'); arr.textContent = ''; setTimeout(next, 250); };
  const avg = a => a.length ? Math.round(a.reduce((x, y) => x + y) / a.length) : 0;
  const end = () => { run = false; F.statRow(stats, [[ok + '/' + N, L('correct', 'doğru')], [avg(rt.c) + 'ms', L('congruent', 'uyumlu')], [avg(rt.i) + 'ms', L('incongruent', 'uyumsuz')], [(avg(rt.i) - avg(rt.c)) + 'ms', L('flanker cost', 'flanker bedeli')]]); start.classList.remove('hide'); F.chime('end'); };
  const start = F.btn(L('Start', 'Başla'), () => { F.ac(); k = ok = 0; rt = { c: [], i: [] }; run = true; stats.innerHTML = ''; start.classList.add('hide'); next(); }, '.pri.lg');
  F.key(e => { if (e.key === 'ArrowLeft') ans('←'); if (e.key === 'ArrowRight') ans('→'); });
  st.append(info, arr, h('div.row.c', F.btn('←', () => ans('←'), '.lg'), F.btn('→', () => ans('→'), '.lg')), start, stats);
}, () => [[L('Flanker cost', 'Flanker bedeli'), L('The extra time you need when the neighbours disagree. Smaller is better — it means noise bothers you less.', 'Komşular farklı yöne baktığında ihtiyaç duyduğun ek süre. Küçük olması iyidir — gürültü seni daha az etkiliyor demektir.')]]);

/* ---------- Odd One Out ---------- */
F.tool('odd-one', (st) => {
  const pairs = [['◯', '◎'], ['▲', '△'], ['L', 'T'], ['6', '9'], ['b', 'd'], ['■', '□'], ['O', 'Q'], ['E', 'F'], ['M', 'N'], ['✦', '✧']];
  let lvl = 1, t0 = 0, lives = 3, iv;
  const box = h('div'), lab = h('div.mid'), tm = h('div.lbl');
  const round = () => {
    const n = Math.min(9, 2 + Math.ceil(lvl / 2)), [a, b] = F.pick(pairs), odd = Math.random() * n * n | 0;
    box.innerHTML = ''; const g = gridBox(n); g.style.gap = n > 6 ? '4px' : '8px'; box.append(g);
    for (let i = 0; i < n * n; i++) { const c = cell({ style: { fontSize: `clamp(14px,${36 / n * 2}px,40px)`, fontFamily: 'var(--mono)', borderRadius: '8px', transform: `rotate(${(Math.random() - .5) * (lvl > 6 ? 30 : 0)}deg)` } }, i === odd ? b : a);
      c.onclick = () => { if (i === odd) { F.tone(600 + lvl * 20, .1, .06); lvl++; lab.textContent = L('Level ', 'Seviye ') + lvl; round(); } else { lives--; F.chime('bad'); c.style.background = 'var(--bad)'; if (lives <= 0) end(); else lab.textContent = L('Level ', 'Seviye ') + lvl + ' · ' + '♥'.repeat(lives); } };
      g.append(c); }
  };
  const end = () => { clearInterval(iv); const b = F.best('odd', lvl - 1, false); box.innerHTML = ''; lab.textContent = L('Reached level ', 'Ulaşılan seviye: ') + (lvl - 1); tm.textContent = L('Best: ', 'En iyi: ') + b; start.classList.remove('hide'); };
  const start = F.btn(L('Start · 60 s', 'Başla · 60 sn'), () => { F.ac(); lvl = 1; lives = 3; t0 = Date.now(); start.classList.add('hide'); lab.textContent = L('Level ', 'Seviye ') + 1; round(); clearInterval(iv); iv = setInterval(() => { const s = 60 - (Date.now() - t0) / 1000; tm.textContent = F.fmt(s); if (s <= 0) end(); }, 250); }, '.pri.lg');
  st.append(lab, tm, box, start);
}, () => [[L('Visual search', 'Görsel arama'), L('Don’t read every cell. Relax your gaze and let the odd one “pop out”. It often does.', 'Her hücreyi okuma. Bakışını gevşet ve farklı olanın “öne çıkmasına” izin ver. Çoğu zaman çıkar.')]]);

/* ---------- Math Sprint ---------- */
F.tool('math-sprint', (st) => {
  let ok = 0, bad = 0, ans = 0, t, run = false, lvl = 1;
  const q = h('div.big', { style: { fontSize: 'clamp(48px,12vw,104px)' } }, '?'), tm = h('div.lbl', '1:00'), stats = h('div.stats');
  const inp = h('input.inp', { inputmode: 'numeric', autocomplete: 'off', style: { maxWidth: '220px', textAlign: 'center', fontSize: '30px', fontFamily: 'var(--mono)' } }); inp.disabled = true;
  const gen = () => {
    const r = (a, b) => Math.floor(F.rand(a, b + 1)), op = F.pick(lvl < 3 ? ['+', '-'] : ['+', '-', '×', '×', '÷']);
    let a, b; if (op === '+') { a = r(2, 9 * lvl + 10); b = r(2, 9 * lvl + 10); ans = a + b; } else if (op === '-') { a = r(10, 20 * lvl); b = r(1, a); ans = a - b; } else if (op === '×') { a = r(2, 12); b = r(2, 9 + lvl); ans = a * b; } else { b = r(2, 12); ans = r(2, 12); a = b * ans; }
    q.textContent = a + ' ' + op + ' ' + b; inp.value = '';
  };
  inp.oninput = () => { if (!run) return; const v = inp.value.trim(); if (v === String(ans)) { ok++; if (ok % 5 === 0) lvl++; F.tone(700, .06, .05); gen(); } else if (v.length >= String(ans).length && v !== String(ans).slice(0, v.length)) { bad++; F.chime('bad'); inp.value = ''; } };
  const start = F.btn(L('Start', 'Başla'), () => { F.ac(); ok = bad = 0; lvl = 1; run = true; inp.disabled = false; inp.focus(); start.classList.add('hide'); stats.innerHTML = ''; gen();
    t = F.timer({ total: 60, onTick: s => tm.textContent = F.fmt(s), onEnd: () => { run = false; inp.disabled = true; q.textContent = ok; F.chime('end'); const b = F.best('math', ok, false); F.statRow(stats, [[ok, L('correct', 'doğru')], [bad, L('mistakes', 'hata')], [b, L('best', 'en iyi')]]); start.classList.remove('hide'); start.textContent = L('Again', 'Tekrar'); } }); t.start(); }, '.pri.lg');
  st.append(tm, q, inp, start, stats, h('div.note', L('Answers submit themselves when correct.', 'Doğru cevaplar kendiliğinden gönderilir.')));
}, () => [[L('Mental warm-up', 'Zihinsel ısınma'), L('One minute of arithmetic wakes up the same systems you use for focused work. Good before a hard task.', 'Bir dakikalık aritmetik, odaklı çalışmada kullandığın sistemleri uyandırır. Zor bir işten önce iyidir.')]]);

/* ---------- Aim ---------- */
F.tool('aim', (st) => {
  st.classList.add('flush'); st.style.cursor = 'crosshair';
  const c = F.canvas(st);
  let tg = null, n = 0, N = 20, t0 = 0, run = false, misses = 0, born = 0, rts = [];
  const hud = h('div', { style: { position: 'absolute', top: '16px', left: 0, right: 0, textAlign: 'center', pointerEvents: 'none' } });
  const start = F.btn(L('Start · 20 targets', 'Başla · 20 hedef'), e => { e.stopPropagation(); F.ac(); n = misses = 0; rts = []; run = true; t0 = performance.now(); start.classList.add('hide'); spawn(); }, '.pri.lg');
  start.style.cssText += ';position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)';
  const spawn = () => { const r = Math.max(16, 34 - n); tg = { x: F.rand(r + 10, c.W - r - 10), y: F.rand(r + 50, c.H - r - 10), r }; born = performance.now(); };
  c.cv.onpointerdown = e => {
    if (!run || !tg) return; const p = c.pos(e);
    if (Math.hypot(p.x - tg.x, p.y - tg.y) <= tg.r + 4) { rts.push(performance.now() - born); n++; F.tone(900, .05, .06); if (n >= N) return end(); spawn(); } else { misses++; F.chime('tick'); }
  };
  const end = () => { run = false; tg = null; const avg = Math.round(rts.reduce((a, b) => a + b) / rts.length), acc = Math.round(N / (N + misses) * 100), b = F.best('aim', avg); hud.innerHTML = `<div class="mid">${avg} ms</div><div class="lbl">${acc}% ${L('accuracy', 'isabet')} · ${L('best', 'en iyi')} ${b} ms</div>`; start.textContent = L('Again', 'Tekrar'); start.classList.remove('hide'); F.chime('end'); };
  const loop = () => {
    const { ctx, W, H } = c; if (W) { ctx.clearRect(0, 0, W, H);
      if (tg) { const age = (performance.now() - born) / 1000; ctx.fillStyle = F.css('--acc-soft'); ctx.beginPath(); ctx.arc(tg.x, tg.y, tg.r + 8 + Math.sin(age * 8) * 2, 0, 7); ctx.fill(); ctx.fillStyle = F.css('--acc'); ctx.beginPath(); ctx.arc(tg.x, tg.y, tg.r, 0, 7); ctx.fill(); ctx.fillStyle = F.css('--bg'); ctx.beginPath(); ctx.arc(tg.x, tg.y, tg.r * .35, 0, 7); ctx.fill(); }
      if (run) hud.innerHTML = `<div class="lbl">${n} / ${N}</div>`; }
    requestAnimationFrame(loop);
  };
  st.append(hud, start); loop();
}, () => [[L('Hand–eye focus', 'El-göz odağı'), L('Targets get smaller as you go. Speed comes from relaxed precision, not tension.', 'Hedefler ilerledikçe küçülür. Hız gerginlikten değil, rahat bir isabetten gelir.')]]);

/* ---------- Multi-Track ---------- */
F.tool('multi-track', (st) => {
  st.classList.add('flush');
  const c = F.canvas(st);
  let balls = [], phase = 'idle', T = 3, N = 8, t0 = 0, picked = [], lvl = 1;
  const hud = h('div', { style: { position: 'absolute', top: '16px', left: 0, right: 0, textAlign: 'center', pointerEvents: 'none' } });
  const start = F.btn(L('Start', 'Başla'), e => { e.stopPropagation(); go(); }, '.pri.lg');
  start.style.cssText += ';position:absolute;left:50%;bottom:20px;transform:translateX(-50%)';
  const go = () => {
    F.ac(); start.classList.add('hide'); N = 6 + lvl; const R = 18, sp = 1.2 + lvl * .25;
    balls = [...Array(N)].map((_, i) => ({ x: F.rand(R, c.W - R), y: F.rand(R + 40, c.H - R), vx: F.rand(-1, 1) * sp, vy: F.rand(-1, 1) * sp, t: i < T, r: R }));
    picked = []; phase = 'show'; t0 = performance.now(); hud.innerHTML = `<div class="lbl">${L('Remember the orange ones', 'Turuncuları hatırla')} · ${L('level', 'seviye')} ${lvl}</div>`;
  };
  c.cv.onpointerdown = e => {
    if (phase !== 'pick') return; const p = c.pos(e), b = balls.find(b => Math.hypot(b.x - p.x, b.y - p.y) < b.r + 8 && !picked.includes(b)); if (!b) return;
    picked.push(b); F.tone(b.t ? 700 : 200, .12, .07);
    if (picked.length === T) { const ok = picked.filter(b => b.t).length; phase = 'result'; if (ok === T) { lvl++; F.chime('soft'); } else { F.best('mot', lvl, false); lvl = Math.max(1, lvl - 1); F.chime('bad'); }
      hud.innerHTML = `<div class="mid">${ok} / ${T}</div><div class="lbl">${L('Best level', 'En iyi seviye')}: ${F.best('mot', null, false) || lvl}</div>`; start.textContent = L('Next', 'Sonraki'); start.classList.remove('hide'); }
  };
  const loop = () => {
    const { ctx, W, H } = c; if (W) { ctx.clearRect(0, 0, W, H); const el = (performance.now() - t0) / 1000;
      if (phase === 'show' && el > 2) { phase = 'move'; hud.innerHTML = `<div class="lbl">${L('Follow them…', 'Takip et…')}</div>`; }
      if (phase === 'move' && el > 9) { phase = 'pick'; hud.innerHTML = `<div class="lbl">${L('Tap the ' + T + ' you followed', 'Takip ettiğin ' + T + ' topa dokun')}</div>`; }
      balls.forEach(b => {
        if (phase === 'move') { b.x += b.vx; b.y += b.vy; if (b.x < b.r || b.x > W - b.r) b.vx *= -1; if (b.y < b.r + 30 || b.y > H - b.r) b.vy *= -1; if (Math.random() < .01) { b.vx += F.rand(-.4, .4); b.vy += F.rand(-.4, .4); } }
        const show = phase === 'show' || phase === 'result'; ctx.fillStyle = show && b.t ? F.css('--acc') : picked.includes(b) ? F.css('--mut') : F.css('--fg');
        ctx.globalAlpha = phase === 'result' && !b.t && !picked.includes(b) ? .3 : 1; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
        if (phase === 'result' && picked.includes(b)) { ctx.strokeStyle = b.t ? F.css('--ok') : F.css('--bad'); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 5, 0, 7); ctx.stroke(); }
      }); }
    requestAnimationFrame(loop);
  };
  st.append(hud, start); loop();
}, () => [[L('Divided attention', 'Bölünmüş dikkat'), L('Air-traffic controllers and goalkeepers do this all day. Most people top out around four objects.', 'Hava trafik kontrolörleri ve kaleciler bunu bütün gün yapar. Çoğu insan dört nesne civarında sınırına ulaşır.')]]);

/* ---------- Word Recall ---------- */
F.tool('word-recall', (st) => {
  const W = F.lang === 'tr' ? ['elma', 'köprü', 'bulut', 'kalem', 'deniz', 'anahtar', 'orman', 'saat', 'ayna', 'tuz', 'kapı', 'yıldız', 'çay', 'kuş', 'taş', 'mum', 'yol', 'kitap', 'balık', 'rüzgar', 'gemi', 'bahçe', 'kar', 'tren', 'zil', 'kum', 'şapka', 'limon', 'dağ', 'pencere', 'çanta', 'nehir', 'piyano', 'tavşan', 'fener', 'bal']
    : ['apple', 'bridge', 'cloud', 'pencil', 'ocean', 'key', 'forest', 'clock', 'mirror', 'salt', 'door', 'star', 'tea', 'bird', 'stone', 'candle', 'road', 'book', 'fish', 'wind', 'ship', 'garden', 'snow', 'train', 'bell', 'sand', 'hat', 'lemon', 'mountain', 'window', 'bag', 'river', 'piano', 'rabbit', 'lantern', 'honey'];
  let set = [], phase = 0, t;
  const view = h('div.col', { style: { alignItems: 'center', width: '100%', gap: '18px' } });
  const render = () => {
    view.innerHTML = '';
    if (phase === 0) view.append(h('div.mid', { style: { textAlign: 'center' } }, L('12 words. 30 seconds. Then write as many as you remember.', '12 kelime. 30 saniye. Sonra hatırladığın kadarını yaz.')), F.btn(L('Show words', 'Kelimeleri göster'), () => { F.ac(); set = F.shuffle(W.slice()).slice(0, 12); phase = 1; render(); }, '.pri.lg'));
    else if (phase === 1) {
      const tm = h('div.lbl'), g = h('div.grid2', { style: { maxWidth: '560px', gridTemplateColumns: 'repeat(3,1fr)' } }, set.map(w => h('div.box', { style: { textAlign: 'center', font: '400 22px var(--serif)', padding: '12px 6px' } }, w)));
      view.append(tm, g, F.btn(L('I’m ready', 'Hazırım'), () => { t.pause(); phase = 2; render(); }, '.ghost'));
      t = F.timer({ total: 30, onTick: s => tm.textContent = F.fmt(s), onEnd: () => { phase = 2; F.chime('soft'); render(); } }); t.start();
    } else if (phase === 2) {
      const ta = h('textarea.inp', { rows: 6, placeholder: L('Type the words you remember, separated by spaces or lines', 'Hatırladığın kelimeleri boşluk ya da satırla ayırarak yaz'), style: { maxWidth: '560px' } });
      view.append(h('div.mid', L('What do you remember?', 'Ne hatırlıyorsun?')), ta, F.btn(L('Check', 'Kontrol et'), () => {
        const got = new Set(ta.value.toLocaleLowerCase(F.lang).split(/[\s,;]+/).filter(Boolean)), ok = set.filter(w => got.has(w)); const b = F.best('recall', ok.length, false);
        view.innerHTML = ''; view.append(h('div.big', ok.length + '/12'), h('div.note', L('Best: ', 'En iyi: ') + b), h('div.tbar', set.map(w => h('span.chip' + (ok.includes(w) ? '.on' : ''), w))), F.btn(L('Again', 'Tekrar'), () => { phase = 0; render(); }, '.pri')); F.chime('end');
      }, '.pri.lg'));
      setTimeout(() => ta.focus(), 50);
    }
  };
  st.append(view); render();
}, () => [[L('Memory palace', 'Hafıza sarayı'), L('Place each word somewhere in your home as you read it. Walk through the house to recall them.', 'Okurken her kelimeyi evinde bir yere yerleştir. Hatırlamak için evin içinde dolaş.')]]);

/* ---------- Shade ---------- */
F.tool('shade', (st) => {
  let lvl = 1, lives = 3, t0 = 0, iv;
  const box = h('div'), lab = h('div.mid'), tm = h('div.lbl');
  const round = () => {
    const n = Math.min(8, 2 + Math.floor(lvl / 3)), hue = Math.random() * 360, sat = F.rand(45, 75), lig = F.rand(40, 62), d = Math.max(1.5, 18 - lvl * 1.1), odd = Math.random() * n * n | 0;
    box.innerHTML = ''; const g = gridBox(n, 'min(400px,86vw)'); g.style.gap = '5px'; box.append(g);
    for (let i = 0; i < n * n; i++) { const c = cell({ style: { background: `hsl(${hue},${sat}%,${i === odd ? lig + d : lig}%)`, border: 0, borderRadius: '8px' } });
      c.onclick = () => { if (i === odd) { lvl++; F.tone(500 + lvl * 15, .08, .05); lab.textContent = L('Level ', 'Seviye ') + lvl; round(); } else { lives--; F.chime('bad'); g.children[odd].style.outline = '3px solid var(--fg)'; if (lives <= 0) end(); else { lab.textContent = L('Level ', 'Seviye ') + lvl + ' · ' + '♥'.repeat(lives); setTimeout(round, 700); } } };
      g.append(c); }
  };
  const end = () => { clearInterval(iv); const b = F.best('shade', lvl - 1, false); lab.textContent = L('Reached level ', 'Ulaşılan seviye: ') + (lvl - 1); tm.textContent = L('Best: ', 'En iyi: ') + b; start.classList.remove('hide'); };
  const start = F.btn(L('Start · 60 s', 'Başla · 60 sn'), () => { F.ac(); lvl = 1; lives = 3; t0 = Date.now(); start.classList.add('hide'); lab.textContent = L('Level ', 'Seviye ') + 1; round(); clearInterval(iv); iv = setInterval(() => { const s = 60 - (Date.now() - t0) / 1000; tm.textContent = F.fmt(s); if (s <= 0) end(); }, 250); }, '.pri.lg');
  st.append(lab, tm, box, start);
}, () => [[L('Fine attention', 'İnce dikkat'), L('Late levels need a few percent of lightness difference. Turn up your screen brightness and look at the grid as a whole.', 'Son seviyeler yüzde birkaçlık parlaklık farkı gerektirir. Ekran parlaklığını artır ve tabloya bütün olarak bak.')]]);

/* ---------- Trail Making ---------- */
F.tool('trail', (st) => {
  st.classList.add('flush');
  const c = F.canvas(st, () => { if (pts.length) layout(); });
  let mode = 'B', pts = [], next = 0, t0 = 0, done = false, errs = 0;
  const hud = h('div', { style: { position: 'absolute', top: '14px', left: 0, right: 0, textAlign: 'center', pointerEvents: 'none' } });
  const labels = () => { const n = 16, out = []; const A = F.lang === 'tr' ? 'ABCÇDEFGH' : 'ABCDEFGH'; for (let i = 0; i < n; i++) out.push(mode === 'A' ? String(i + 1) : i % 2 ? A[i >> 1] : String((i >> 1) + 1)); return out; };
  const layout = () => { const L2 = labels(), R = 22; pts = []; let tries = 0; while (pts.length < L2.length && tries++ < 5000) { const p = { x: F.rand(R + 8, c.W - R - 8), y: F.rand(R + 50, c.H - R - 60) }; if (pts.every(q => Math.hypot(q.x - p.x, q.y - p.y) > R * 2.6)) pts.push(p); } pts.forEach((p, i) => p.l = L2[i]); };
  const reset = () => { next = 0; t0 = 0; done = false; errs = 0; layout(); hud.innerHTML = `<div class="lbl">${mode === 'A' ? '1 → 2 → 3 …' : '1 → A → 2 → B …'}</div>`; };
  c.cv.onpointerdown = e => {
    if (done) return; const p = c.pos(e), k = pts.findIndex(q => Math.hypot(q.x - p.x, q.y - p.y) < 26); if (k < 0) return; F.ac();
    if (k === next) { if (!t0) t0 = performance.now(); next++; F.tone(400 + next * 25, .08, .05); if (next === pts.length) { done = true; const s = (performance.now() - t0) / 1000, b = F.best('trail' + mode, Math.round(s * 10) / 10); hud.innerHTML = `<div class="mid">${s.toFixed(1)}s</div><div class="lbl">${errs} ${L('errors', 'hata')} · ${L('best', 'en iyi')} ${b}s</div>`; F.chime('end'); } }
    else if (k > next) { errs++; F.chime('bad'); }
  };
  const loop = () => {
    const { ctx, W, H } = c; if (W) { if (!pts.length) reset(); ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = F.css('--acc'); ctx.lineWidth = 2.5; ctx.beginPath(); pts.slice(0, next).forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke();
      pts.forEach((p, i) => { ctx.fillStyle = i < next ? F.css('--acc') : F.css('--card'); ctx.strokeStyle = i < next ? F.css('--acc') : F.css('--line2'); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p.x, p.y, 20, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = i < next ? F.css('--acc-ink') : F.css('--fg'); ctx.font = '500 16px ' + F.css('--sans'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(p.l, p.x, p.y + 1); }); }
    requestAnimationFrame(loop);
  };
  const bar = h('div.row.c', { style: { position: 'absolute', bottom: '14px', left: 0, right: 0 } }, F.seg([['A', L('Part A', 'Bölüm A')], ['B', L('Part B', 'Bölüm B')]], mode, v => { mode = v; reset(); }), F.btn(L('Shuffle', 'Karıştır'), reset, '.sm'));
  st.append(hud, bar); loop();
}, () => [[L('Switching costs', 'Geçiş bedeli'), L('Part B forces you to switch between numbers and letters. The gap between A and B is a small picture of what multitasking costs you.', 'Bölüm B seni sayılar ve harfler arasında geçiş yapmaya zorlar. A ile B arasındaki fark, çoklu görevin sana maliyetinin küçük bir resmidir.')]]);

/* ---------- Peripheral Vision ---------- */
F.tool('peripheral', (st) => {
  const A = 'ABDEHKMNRSTXZ'.split('');
  let lvl = 1, ok = 0, k = 0, N = 15, cur = '', run = false;
  const field = h('div', { style: { position: 'relative', width: '100%', maxWidth: '720px', height: 'min(56vh,420px)', border: '1px solid var(--line)', borderRadius: '16px', overflow: 'hidden' } });
  const fix = h('div', { style: { position: 'absolute', left: '50%', top: '50%', width: '10px', height: '10px', margin: '-5px', borderRadius: '50%', background: 'var(--acc)' } });
  const let_ = h('div', { style: { position: 'absolute', font: '600 28px var(--mono)', opacity: 0, transform: 'translate(-50%,-50%)' } });
  field.append(fix, let_);
  const lab = h('div.lbl', L('Stare at the dot. Which letter flashed?', 'Noktaya bak. Hangi harf parladı?')), btns = h('div.tbar'), stats = h('div.stats');
  const trial = async () => {
    if (k >= N) return end(); k++; btns.innerHTML = '';
    cur = F.pick(A); const ang = Math.random() * Math.PI * 2, rad = Math.min(.46, .22 + lvl * .03);
    let_.textContent = cur; let_.style.left = (50 + Math.cos(ang) * rad * 100) + '%'; let_.style.top = (50 + Math.sin(ang) * rad * 100) + '%';
    await F.sleep(F.rand(600, 1400)); let_.style.opacity = 1; await F.sleep(Math.max(60, 220 - lvl * 15)); let_.style.opacity = 0;
    const opts = F.shuffle([cur, ...F.shuffle(A.filter(x => x !== cur)).slice(0, 3)]);
    opts.forEach(o => btns.append(F.btn(o, () => { if (o === cur) { ok++; lvl++; F.tone(700, .06, .05); } else { lvl = Math.max(1, lvl - 1); F.chime('bad'); } trial(); }, '.lg')));
  };
  const end = () => { run = false; btns.innerHTML = ''; const b = F.best('periph', ok, false); F.statRow(stats, [[ok + '/' + N, L('correct', 'doğru')], [lvl, L('level', 'seviye')], [b, L('best', 'en iyi')]]); start.classList.remove('hide'); F.chime('end'); };
  const start = F.btn(L('Start', 'Başla'), () => { F.ac(); lvl = 1; ok = k = 0; run = true; stats.innerHTML = ''; start.classList.add('hide'); trial(); }, '.pri.lg');
  st.append(lab, field, btns, start, stats);
}, () => [[L('Wider awareness', 'Daha geniş farkındalık'), L('Each correct answer flashes the letter faster and further out. Keep your eyes still — moving them is cheating, and too slow anyway.', 'Her doğru cevapta harf daha hızlı ve daha uzakta parlar. Gözlerini sabit tut — oynatmak hiledir ve zaten çok yavaştır.')]]);
})();
