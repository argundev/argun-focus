(() => {
const { h, L } = F;
const best = (k, v, lower = true) => { const b = F.store.get('best:' + k, null); if (v != null && (b == null || (lower ? v < b : v > b))) { F.store.set('best:' + k, v); return v; } return b; };

/* ---------- Schulte Table ---------- */
F.tool('schulte', (st) => {
  let n = 5, next = 1, t0 = 0, iv, errs = 0;
  const grid = h('div', { style: { display: 'grid', gap: '6px', width: 'min(460px,86vw)', aspectRatio: '1', position: 'relative' } });
  const time = h('div.mid.mono', { style: { fontFamily: 'var(--mono)', fontSize: '24px' } }, '0.00');
  const lab = h('div.lbl', '');
  const bestEl = h('div.note', '');
  const showBest = () => { const b = best('schulte' + n); bestEl.textContent = b ? L('Best ' + n + '×' + n + ': ', 'En iyi ' + n + '×' + n + ': ') + b.toFixed(2) + 's' : ''; };
  const build = () => {
    clearInterval(iv); next = 1; t0 = 0; errs = 0; time.textContent = '0.00'; lab.textContent = L('Find', 'Bul') + ' 1';
    grid.innerHTML = ''; grid.style.gridTemplateColumns = `repeat(${n},1fr)`;
    F.shuffle([...Array(n * n)].map((_, i) => i + 1)).forEach(v => {
      const c = h('button', { type: 'button', style: { border: '1px solid var(--line)', borderRadius: '10px', background: 'var(--bg2)', font: `400 clamp(18px,${22 / n * 5}px,34px) var(--serif)`, cursor: 'pointer', color: 'var(--fg)', transition: 'background .2s,color .2s' } }, String(v));
      c.onclick = () => {
        if (v !== next) { errs++; F.chime('bad'); c.animate([{ background: 'var(--bad)' }, { background: 'var(--bg2)' }], { duration: 300 }); return; }
        if (next === 1) { t0 = performance.now(); iv = setInterval(() => time.textContent = ((performance.now() - t0) / 1000).toFixed(2), 50); }
        c.style.background = 'var(--acc-soft)'; c.style.color = 'var(--dim)'; F.chime('tick');
        next++; lab.textContent = L('Find', 'Bul') + ' ' + next;
        if (next > n * n) { clearInterval(iv); const s = (performance.now() - t0) / 1000; time.textContent = s.toFixed(2) + 's'; lab.textContent = L('Done · ', 'Bitti · ') + errs + L(' mistakes', ' hata'); F.chime('end'); best('schulte' + n, s); showBest(); }
      };
      grid.append(c);
    });
    grid.append(h('span', { style: { position: 'absolute', left: '50%', top: '50%', width: '6px', height: '6px', margin: '-3px', borderRadius: '50%', background: 'var(--acc)', pointerEvents: 'none' } }));
    showBest();
  };
  st.append(F.seg([[3, '3×3'], [4, '4×4'], [5, '5×5'], [6, '6×6'], [7, '7×7']], n, v => { n = +v; build(); }), lab, grid, time, h('button.btn.ghost', { type: 'button', onclick: build }, L('Shuffle', 'Karıştır')), bestEl);
  build();
}, () => [[L('How to play', 'Nasıl oynanır'), L('Keep your eyes on the orange dot in the center. Find the numbers in order using peripheral vision.', 'Gözlerini ortadaki turuncu noktada tut. Rakamları çevresel görüşünle sırayla bul.')],
  [L('Benchmarks', 'Referanslar'), L('For 5×5, under 25 seconds is good, under 15 is excellent.', '5×5 için 25 saniyenin altı iyi, 15’in altı mükemmel.')]]);

/* ---------- Stroop ---------- */
F.tool('stroop', (st) => {
  const C = [['red', L('RED', 'KIRMIZI'), '#e5484d'], ['blue', L('BLUE', 'MAVİ'), '#3e8bff'], ['green', L('GREEN', 'YEŞİL'), '#30a46c'], ['yellow', L('YELLOW', 'SARI'), '#f5c518']];
  const N = 20; let k = 0, ok = 0, times = [], t0 = 0, cur, on = false;
  const word = h('div', { style: { font: '600 clamp(52px,11vw,104px)/1 var(--sans)', letterSpacing: '-.02em', minHeight: '1.1em' } }, '');
  const info = h('div.lbl', L(N + ' rounds · choose the INK colour', N + ' tur · MÜREKKEP rengini seç'));
  const btns = h('div.row.c', C.map(([id, name, col], i) => h('button.btn.lg', { type: 'button', style: { minWidth: '120px' }, onclick: () => pick(id) }, h('span', { style: { width: '12px', height: '12px', borderRadius: '50%', background: col } }), name, h('span.kbd', i + 1))));
  const res = h('div.stats');
  const startB = h('button.btn.pri.lg', { type: 'button' }, L('Start', 'Başla'));
  const next = () => {
    if (k >= N) return end();
    const w = C[Math.random() * 4 | 0]; let ink = C[Math.random() * 4 | 0];
    if (Math.random() < .75) while (ink === w) ink = C[Math.random() * 4 | 0];
    cur = ink[0]; word.textContent = w[1]; word.style.color = ink[2]; t0 = performance.now(); info.textContent = (k + 1) + ' / ' + N;
  };
  const pick = id => {
    if (!on) return;
    const dt = performance.now() - t0; k++;
    if (id === cur) { ok++; times.push(dt); F.chime('tick'); } else { F.chime('bad'); word.animate([{ transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'none' }], { duration: 200 }); }
    next();
  };
  const end = () => {
    on = false; word.textContent = ''; const avg = times.length ? times.reduce((a, b) => a + b) / times.length : 0;
    const b = best('stroop', ok === N ? Math.round(avg) : null);
    res.innerHTML = '';
    [[ok + '/' + N, L('correct', 'doğru')], [Math.round(avg) + 'ms', L('avg time', 'ort. süre')], [b ? b + 'ms' : '—', L('best perfect run', 'en iyi kusursuz tur')]].forEach(([v, l]) => res.append(h('div.stat', h('b', v), h('span', l))));
    startB.classList.remove('hide'); startB.textContent = L('Again', 'Tekrar'); info.textContent = L('Finished', 'Bitti');
  };
  startB.onclick = () => { F.ac(); k = 0; ok = 0; times = []; on = true; res.innerHTML = ''; startB.classList.add('hide'); next(); };
  addEventListener('keydown', e => { if (/^[1-4]$/.test(e.key)) pick(C[e.key - 1][0]); });
  st.append(info, word, btns, startB, res);
}, () => [[L('What it measures', 'Neyi ölçer'), L('Reading is automatic. Overriding it to name the colour is selective attention in action.', 'Okumak otomatiktir. Rengi söylemek için onu bastırmak, seçici dikkatin iş başındaki halidir.')],
  [L('Keys', 'Tuşlar'), L('Use 1–4 on your keyboard for speed.', 'Hız için klavyede 1–4 tuşlarını kullan.')]]);

/* ---------- Reaction Time ---------- */
F.tool('reaction', (st) => {
  let state = 'idle', to, t0, res = [];
  st.style.cursor = 'pointer'; st.style.userSelect = 'none'; st.style.transition = 'background .1s';
  const big = h('div.mid', { style: { textAlign: 'center' } }, L('Click to start', 'Başlamak için tıkla'));
  const sub = h('div.lbl', L('5 tries', '5 deneme'));
  const dots = h('div.row.c');
  const draw = () => { dots.innerHTML = ''; for (let i = 0; i < 5; i++) dots.append(h('span.mono', { style: { minWidth: '64px', textAlign: 'center', color: res[i] ? 'var(--fg)' : 'var(--dim)', fontSize: '14px' } }, res[i] ? res[i] + 'ms' : '—')); };
  const arm = () => { state = 'wait'; st.style.background = 'var(--bg2)'; big.textContent = L('Wait for orange…', 'Turuncuyu bekle…'); sub.textContent = ''; to = setTimeout(() => { state = 'go'; st.style.background = 'var(--acc)'; st.style.color = 'var(--acc-ink)'; big.textContent = L('NOW!', 'ŞİMDİ!'); t0 = performance.now(); }, 1200 + Math.random() * 3000); };
  const hit = () => {
    if (state === 'idle' || state === 'done') { res = []; draw(); arm(); return; }
    if (state === 'wait') { clearTimeout(to); state = 'early'; st.style.background = ''; big.textContent = L('Too early. Click to retry.', 'Çok erken. Tekrar için tıkla.'); F.chime('bad'); return; }
    if (state === 'early') { arm(); return; }
    if (state === 'go') {
      const ms = Math.round(performance.now() - t0); res.push(ms); draw(); st.style.background = ''; st.style.color = '';
      if (res.length < 5) { state = 'between'; big.textContent = ms + ' ms'; sub.textContent = L('Click for next', 'Sonraki için tıkla'); }
      else { state = 'done'; const avg = Math.round(res.reduce((a, b) => a + b) / 5), b = best('reaction', avg); big.textContent = avg + ' ms ' + L('average', 'ortalama'); sub.textContent = L('Best: ', 'En iyi: ') + b + ' ms · ' + L('click to restart', 'yeniden için tıkla'); F.chime('end'); }
      return;
    }
    if (state === 'between') arm();
  };
  st.addEventListener('pointerdown', e => { if (e.button === 0) hit(); });
  addEventListener('keydown', e => { if (e.code === 'Space' && e.target === document.body) { e.preventDefault(); hit(); } });
  st.append(big, sub, dots); draw();
}, () => [[L('Typical', 'Tipik'), L('Most people land between 200 and 280 ms. Sleep, caffeine and stress all move it.', 'Çoğu kişi 200 ile 280 ms arasındadır. Uyku, kafein ve stres bunu değiştirir.')],
  [L('A daily check-in', 'Günlük kontrol'), L('Slower than usual? It may be a sign to rest rather than push.', 'Her zamankinden yavaş mısın? Zorlamak yerine dinlenmenin işareti olabilir.')]]);

/* ---------- N-Back ---------- */
F.tool('n-back', (st) => {
  let n = 2, seq = [], i = -1, iv, pressed = false, hits = 0, miss = 0, fa = 0, run = false;
  const T = 20;
  const grid = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '8px', width: 'min(340px,74vw)', aspectRatio: '1' } });
  const cells = [...Array(9)].map(() => h('div', { style: { borderRadius: '12px', background: 'var(--bg2)', border: '1px solid var(--line)', transition: 'background .15s' } }));
  cells.forEach(c => grid.append(c));
  const info = h('div.lbl', '');
  const res = h('div.stats');
  const match = h('button.btn.lg', { type: 'button', disabled: true }, L('Match', 'Eşleşme'), h('span.kbd', 'A'));
  const startB = h('button.btn.pri.lg', { type: 'button' }, L('Start', 'Başla'));
  const press = () => { if (!run || pressed || i < n) return; pressed = true; const ok = seq[i] === seq[i - n]; ok ? hits++ : fa++; match.style.borderColor = ok ? 'var(--ok)' : 'var(--bad)'; };
  const stepF = () => {
    if (i >= 0 && i >= n && !pressed && seq[i] === seq[i - n]) miss++;
    cells.forEach(c => c.style.background = 'var(--bg2)'); match.style.borderColor = '';
    i++; pressed = false;
    if (i >= seq.length) return end();
    setTimeout(() => { cells[seq[i]].style.background = 'var(--acc)'; F.tone(300 + seq[i] * 40, .15, .05); }, 120);
    setTimeout(() => { if (run) cells[seq[i]].style.background = 'var(--bg2)'; }, 1100);
    info.textContent = (i + 1) + ' / ' + seq.length;
  };
  const end = () => {
    clearInterval(iv); run = false; match.disabled = true; startB.classList.remove('hide');
    const total = seq.reduce((a, v, k) => a + (k >= n && v === seq[k - n]), 0);
    const score = Math.max(0, Math.round((hits - fa) / Math.max(1, total) * 100));
    res.innerHTML = '';
    [[hits + '/' + total, L('hits', 'isabet')], [fa, L('false alarms', 'yanlış alarm')], [score + '%', L('score', 'skor')]].forEach(([v, l]) => res.append(h('div.stat', h('b', v), h('span', l))));
    info.textContent = score >= 80 ? L('Ready for N+1?', 'N+1’e hazır mısın?') : L('Finished', 'Bitti');
    F.chime('end');
  };
  startB.onclick = () => {
    F.ac(); seq = []; for (let k = 0; k < T + n; k++) seq.push(k >= n && Math.random() < .3 ? seq[k - n] : Math.random() * 9 | 0);
    i = -1; hits = miss = fa = 0; run = true; match.disabled = false; res.innerHTML = ''; startB.classList.add('hide');
    stepF(); iv = setInterval(stepF, 2500);
  };
  match.onclick = press;
  addEventListener('keydown', e => { if (e.key === 'a' || e.key === 'A') press(); });
  st.append(F.seg([[1, '1-back'], [2, '2-back'], [3, '3-back']], n, v => { if (!run) n = +v; }), grid, info, h('div.row.c', match, startB), res);
}, () => [[L('How to play', 'Nasıl oynanır'), L('A square lights up every 2.5 s. Press Match when its position is the same as N steps back.', 'Her 2,5 saniyede bir kare yanar. Konumu N adım öncekiyle aynıysa Eşleşme’ye bas.')],
  [L('Working memory', 'Çalışma belleği'), L('The mental scratchpad you use to hold a thought while you act on it. Training it is hard, which is why it’s fun.', 'Bir düşünceyi üzerinde çalışırken tuttuğun zihinsel karalama defteri. Onu çalıştırmak zordur, eğlenceli olan da bu.')]]);

/* ---------- Digit Span ---------- */
F.tool('digit-span', (st) => {
  let len = 3, seq = '', lives = 2, rev = false, busy = false;
  const big = h('div.big', { style: { minHeight: '1em' } }, '');
  const info = h('div.lbl', '');
  const inp = h('input.inp', { inputmode: 'numeric', autocomplete: 'off', placeholder: '…', style: { textAlign: 'center', fontSize: '28px', fontFamily: 'var(--mono)', letterSpacing: '.3em', maxWidth: '360px' } });
  const ib = h('div.w100.hide', { style: { display: 'flex', justifyContent: 'center' } }, inp);
  const startB = h('button.btn.pri.lg', { type: 'button' }, L('Start', 'Başla'));
  const bestEl = h('div.note');
  const showBest = () => { const b = best('span' + (rev ? 'r' : ''), null, false); bestEl.textContent = b ? L('Best span: ', 'En uzun dizi: ') + b : ''; };
  const play = async () => {
    busy = true; ib.classList.add('hide'); seq = ''; for (let i = 0; i < len; i++) seq += Math.random() * 10 | 0;
    info.textContent = L('Remember ', 'Hatırla: ') + len + L(' digits', ' rakam') + ' · ' + '♥'.repeat(lives);
    for (const d of seq) { big.textContent = d; F.tone(400 + +d * 40, .25, .06); await new Promise(r => setTimeout(r, 750)); big.textContent = ''; await new Promise(r => setTimeout(r, 200)); }
    big.textContent = '?'; info.textContent = rev ? L('Type them backwards', 'Tersten yaz') : L('Type them in order', 'Sırayla yaz');
    ib.classList.remove('hide'); inp.value = ''; inp.focus(); busy = false;
  };
  inp.onkeydown = e => {
    if (e.key !== 'Enter' || busy) return;
    const want = rev ? [...seq].reverse().join('') : seq;
    if (inp.value.replace(/\D/g, '') === want) { F.chime('soft'); best('span' + (rev ? 'r' : ''), len, false); len++; big.textContent = '✓'; showBest(); setTimeout(play, 700); }
    else { lives--; F.chime('bad'); big.textContent = want; if (lives <= 0) { info.textContent = L('Your span: ', 'Dizi uzunluğun: ') + (len - 1); ib.classList.add('hide'); startB.classList.remove('hide'); startB.textContent = L('Again', 'Tekrar'); } else setTimeout(play, 1400); }
  };
  startB.onclick = () => { F.ac(); len = 3; lives = 2; startB.classList.add('hide'); play(); };
  st.append(F.seg([[0, L('Forward', 'İleri')], [1, L('Backward', 'Geri')]], 0, v => { rev = !!+v; showBest(); }), info, big, ib, startB, bestEl);
  showBest();
}, () => [[L('The magic number', 'Sihirli sayı'), L('Most adults hold about seven digits forward and five backward. Chunking helps: 4-1-7 becomes “four seventeen”.', 'Çoğu yetişkin ileri yönde yaklaşık yedi, geri yönde beş rakam tutar. Gruplamak yardımcı olur: 4-1-7 “dört on yedi” olur.')]]);

/* ---------- Pursuit ---------- */
F.tool('pursuit', (st) => {
  st.classList.add('flush'); st.style.cursor = 'crosshair';
  const cv = h('canvas.cv'), ctx = cv.getContext('2d');
  const hud = h('div', { style: { position: 'absolute', top: '18px', left: 0, right: 0, textAlign: 'center', pointerEvents: 'none' } });
  const startB = h('button.btn.pri.lg', { type: 'button', style: { position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)' } }, L('Start · 30 s', 'Başla · 30 sn'));
  st.append(cv, hud, startB);
  let mx = -1, my = -1, run = false, t0 = 0, inside = 0, last = 0, R = 46, ph = 0, pv = 0;
  const size = () => { const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1; cv.width = r.width * d; cv.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
  size(); addEventListener('resize', size);
  cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
  cv.addEventListener('pointerdown', e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
  const path = (t, W, H) => [W / 2 + Math.sin(t * .00071) * W * .32 + Math.sin(t * .0017) * W * .08, H / 2 + Math.sin(t * .00093 + 1) * H * .3 + Math.cos(t * .0021) * H * .06];
  const loop = now => {
    const W = cv.width / devicePixelRatio, H = cv.height / devicePixelRatio;
    ctx.clearRect(0, 0, W, H);
    const el = run ? now - t0 : 0, sp = 1 + el / 30000 * 1.4;
    ph += (pv ? now - pv : 0) * (run ? sp : .4); pv = now;
    const [x, y] = path(ph, W, H);
    const inn = Math.hypot(mx - x, my - y) < R;
    if (run) { if (inn) inside += now - last; last = now; }
    ctx.strokeStyle = inn && run ? F.css('--acc') : F.css('--line2'); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.stroke();
    if (inn && run) { ctx.fillStyle = F.css('--acc-soft'); ctx.fill(); }
    ctx.fillStyle = F.css('--acc'); ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill();
    if (run) {
      const pct = inside / Math.max(1, el) * 100;
      hud.innerHTML = `<div class="mid" style="font-size:40px">${pct.toFixed(0)}%</div><div class="lbl">${F.fmt(30 - el / 1000)}</div>`;
      if (el >= 30000) { run = false; const b = best('pursuit', Math.round(pct), false); hud.innerHTML = `<div class="mid">${pct.toFixed(1)}%</div><div class="lbl">${L('Best', 'En iyi')}: ${b}%</div>`; startB.textContent = L('Again', 'Tekrar'); startB.classList.remove('hide'); F.chime('end'); }
    }
    requestAnimationFrame(loop);
  };
  startB.onclick = e => { e.stopPropagation(); F.ac(); run = true; t0 = performance.now(); last = t0; inside = 0; startB.classList.add('hide'); };
  requestAnimationFrame(loop);
}, () => [[L('Sustained attention', 'Sürekli dikkat'), L('Anyone can follow a dot for five seconds. Thirty, as it speeds up, is the real test.', 'Herkes bir noktayı beş saniye takip edebilir. Hızlanırken otuz saniye, asıl sınav budur.')],
  [L('On touch screens', 'Dokunmatik ekranda'), L('Keep your finger on the screen and follow the ring.', 'Parmağını ekranda tut ve halkayı takip et.')]]);
})();
