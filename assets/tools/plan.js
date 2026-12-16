(() => {
const { h, L } = F;

/* ---------- The One Thing ---------- */
F.tool('one-thing', (st) => {
  const s = F.store.get('one', { cur: '', since: 0, done: [] });
  const save = () => F.store.set('one', s);
  const view = h('div.col', { style: { alignItems: 'center', width: '100%', gap: '24px' } });
  st.append(view);
  let iv;
  const render = () => {
    view.innerHTML = ''; clearInterval(iv);
    const today = s.done.filter(d => d.d === F.today());
    if (!s.cur) {
      const inp = h('input.inp', { placeholder: L('If I do only one thing today, it’s…', 'Bugün tek bir şey yapacaksam, o…'), style: { fontSize: 'clamp(20px,3vw,28px)', textAlign: 'center', fontFamily: 'var(--serif)', padding: '18px' } });
      inp.onkeydown = e => { if (e.key === 'Enter' && inp.value.trim()) { s.cur = inp.value.trim(); s.since = Date.now(); save(); render(); } };
      view.append(h('div.lbl', L('What matters most?', 'En önemli şey ne?')), h('div', { style: { width: '100%', maxWidth: '720px' } }, inp),
        h('div.note', L('Press Enter. Everything else becomes “later”.', 'Enter’a bas. Geri kalan her şey “sonra” olur.')));
      setTimeout(() => inp.focus(), 50);
    } else {
      const el = h('span.mono.mut', '');
      const tick = () => el.textContent = L('on it for ', 'üzerinde: ') + F.fmt((Date.now() - s.since) / 1000);
      tick(); iv = setInterval(tick, 1000);
      view.append(h('div.lbl', L('The one thing', 'Tek şey')),
        h('div', { style: { fontFamily: 'var(--serif)', fontSize: 'clamp(36px,7vw,84px)', lineHeight: 1.02, letterSpacing: '-.03em', textAlign: 'center', maxWidth: '900px', overflowWrap: 'anywhere' } }, s.cur), el,
        h('div.row.c',
          h('button.btn.pri.lg', { type: 'button', onclick: () => { F.chime('end'); F.logFocus((Date.now() - s.since) / 60000); s.done.push({ t: s.cur, d: F.today() }); s.done = s.done.slice(-100); s.cur = ''; save(); burst(); render(); } }, '✓ ' + L('Done', 'Bitti')),
          h('button.btn.lg.ghost', { type: 'button', onclick: () => { s.cur = ''; save(); render(); } }, L('Change', 'Değiştir'))));
    }
    if (today.length) view.append(h('div.w100', h('div.lbl', { style: { margin: '10px 0 8px', textAlign: 'center' } }, L('Finished today', 'Bugün bitenler')), h('ul.list', today.map(d => h('li.done', h('span.t', d.t))))));
  };
  const burst = () => {
    for (let i = 0; i < 24; i++) {
      const a = Math.random() * Math.PI * 2, r = 120 + Math.random() * 160;
      const p = h('span', { style: { position: 'absolute', left: '50%', top: '45%', width: '6px', height: '6px', borderRadius: '50%', background: i % 3 ? 'var(--acc)' : 'var(--fg)', pointerEvents: 'none' } });
      st.append(p);
      p.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px)`, opacity: 0 }], { duration: 900 + Math.random() * 400, easing: 'cubic-bezier(.1,.8,.3,1)' }).onfinish = () => p.remove();
    }
  };
  render();
}, () => [[L('One, not three', 'Üç değil, bir'), L('A to-do list with ten items is a list of ten distractions. Pick the one that makes the rest easier or unnecessary.', 'On maddelik bir yapılacaklar listesi on dikkat dağıtıcının listesidir. Geri kalanları kolaylaştıran ya da gereksiz kılanı seç.')],
  [L('Use focus mode', 'Odak modunu kullan'), L('Put it fullscreen on a second monitor. Let it stare back at you.', 'İkinci bir monitörde tam ekran yap. Sana dik dik baksın.')]]);

/* ---------- Eisenhower Matrix ---------- */
F.tool('matrix', (st) => {
  const s = F.store.get('matrix', { q: [[], [], [], []] });
  const save = () => F.store.set('matrix', s);
  const Q = [
    [L('Do', 'Yap'), L('Urgent · Important', 'Acil · Önemli')],
    [L('Schedule', 'Planla'), L('Not urgent · Important', 'Acil değil · Önemli')],
    [L('Delegate', 'Devret'), L('Urgent · Not important', 'Acil · Önemsiz')],
    [L('Delete', 'Sil'), L('Not urgent · Not important', 'Acil değil · Önemsiz')]];
  st.style.alignItems = 'stretch';
  const grid = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,280px),1fr))', gap: '12px', width: '100%' } });
  let drag = null;
  const draw = () => {
    grid.innerHTML = '';
    Q.forEach(([t, sub], qi) => {
      const inp = h('input.inp', { placeholder: '+ ' + L('Add', 'Ekle'), style: { padding: '8px 12px', fontSize: '14px' } });
      inp.onkeydown = e => { if (e.key === 'Enter' && inp.value.trim()) { s.q[qi].push(inp.value.trim()); save(); draw(); grid.children[qi].querySelector('input').focus(); } };
      const box = h('div', { style: { border: '1px solid var(--line)', borderRadius: '16px', padding: '16px', background: qi === 0 ? 'var(--acc-soft)' : 'var(--bg2)', minHeight: '220px', display: 'flex', flexDirection: 'column', gap: '8px' } },
        h('div.row', { style: { justifyContent: 'space-between', alignItems: 'baseline' } }, h('b', { style: { font: '400 26px var(--serif)' } }, t), h('span.tag', sub)),
        s.q[qi].map((it, ii) => h('div', { draggable: 'true', ondragstart: () => drag = [qi, ii], style: { display: 'flex', gap: '8px', alignItems: 'center', padding: '8px 10px', borderRadius: '10px', background: 'var(--card)', border: '1px solid var(--line)', cursor: 'grab', fontSize: '15px', textDecoration: qi === 3 ? 'line-through' : '', color: qi === 3 ? 'var(--dim)' : '' } },
          h('span', { style: { flex: 1, overflowWrap: 'anywhere' } }, it),
          h('button.x', { type: 'button', title: L('Move', 'Taşı'), onclick: () => { s.q[(qi + 1) % 4].push(s.q[qi].splice(ii, 1)[0]); save(); draw(); } }, '↻'),
          h('button.x', { type: 'button', onclick: () => { s.q[qi].splice(ii, 1); save(); draw(); } }, '×'))),
        h('div', { style: { marginTop: 'auto' } }, inp));
      box.ondragover = e => { e.preventDefault(); box.style.borderColor = 'var(--acc)'; };
      box.ondragleave = () => box.style.borderColor = '';
      box.ondrop = e => { e.preventDefault(); if (drag) { const [a, b] = drag; s.q[qi].push(s.q[a].splice(b, 1)[0]); drag = null; save(); draw(); } };
      grid.append(box);
    });
  };
  st.append(grid, h('div.row.c', h('button.btn.sm.ghost', { type: 'button', onclick: () => { s.q[3] = []; save(); draw(); } }, L('Empty “Delete”', '“Sil”i boşalt'))));
  draw();
}, () => [[L('Urgent is not important', 'Acil, önemli değildir'), L('Most of what screams for attention lives in the bottom row. Most of what matters lives top right — and gets ignored.', 'Dikkat için bağıran şeylerin çoğu alt sırada yaşar. Önemli olanların çoğu sağ üstte yaşar — ve görmezden gelinir.')],
  [L('Move things', 'Taşı'), L('Drag cards between boxes, or tap ↻ to rotate one to the next box.', 'Kartları kutular arasında sürükle ya da sonraki kutuya geçirmek için ↻’ye dokun.')]]);

/* ---------- Eat the Frog ---------- */
F.tool('frog', (st) => {
  const s = F.store.get('frog', { list: [], frog: null, eaten: 0 });
  const save = () => F.store.set('frog', s);
  const inp = h('input.inp', { placeholder: L('Add a task you’ve been avoiding', 'Ertelediğin bir iş ekle') });
  const ul = h('ul.list'), top = h('div.col', { style: { alignItems: 'center', gap: '14px' } });
  const pick = h('button.btn.pri.lg', { type: 'button' }, '🐸 ' + L('Find my frog', 'Kurbağamı bul'));
  const draw = () => {
    ul.innerHTML = ''; top.innerHTML = '';
    const f = s.list.find(x => x.id === s.frog);
    if (f) top.append(h('div', { style: { fontSize: '64px', lineHeight: 1 } }, '🐸'), h('div.lbl', L('Your frog for today', 'Bugünkü kurbağan')),
      h('div.mid', { style: { textAlign: 'center', maxWidth: '640px' } }, f.t),
      h('button.btn.pri.lg', { type: 'button', onclick: () => { F.chime('end'); s.eaten++; s.list = s.list.filter(x => x !== f); s.frog = null; save(); draw(); } }, L('I ate it', 'Yedim')));
    else top.append(h('div.mid', { style: { textAlign: 'center', color: 'var(--mut)', fontStyle: 'italic' } }, s.list.length ? L('Rate the dread, then find your frog.', 'Çekinme düzeyini puanla, sonra kurbağanı bul.') : L('List the tasks you keep pushing to tomorrow.', 'Sürekli yarına ittiğin işleri listele.')));
    s.list.forEach(it => ul.append(h('li', { style: it.id === s.frog ? { borderColor: 'var(--acc)' } : {} },
      h('span.t', it.t),
      h('span.row', { style: { gap: '2px' } }, [1, 2, 3, 4, 5].map(n => h('button.x', { type: 'button', title: L('Dread ', 'Çekinme ') + n, style: { fontSize: '15px', color: n <= it.r ? 'var(--acc)' : 'var(--line2)' }, onclick: () => { it.r = n; save(); draw(); } }, '●'))),
      h('button.x', { type: 'button', onclick: () => { s.list = s.list.filter(x => x !== it); if (s.frog === it.id) s.frog = null; save(); draw(); } }, '×'))));
    pick.disabled = !s.list.length || !!f;
  };
  pick.onclick = () => {
    const max = Math.max(...s.list.map(x => x.r)), c = s.list.filter(x => x.r === max);
    let k = 0; const spin = setInterval(() => { s.frog = c[k++ % c.length].id; draw(); F.chime('tick'); if (k > 8) { clearInterval(spin); s.frog = c[Math.random() * c.length | 0].id; save(); draw(); } }, 90);
  };
  inp.onkeydown = e => { if (e.key === 'Enter' && inp.value.trim()) { s.list.push({ id: F.uid(), t: inp.value.trim(), r: 3 }); inp.value = ''; save(); draw(); } };
  const eaten = h('div.note', '');
  st.append(top, pick, h('div.w100', inp), ul, eaten);
  draw(); eaten.textContent = s.eaten ? L('Frogs eaten so far: ', 'Şu ana kadar yenen kurbağa: ') + s.eaten : '';
}, () => [[L('The idea', 'Fikir'), L('If you have to eat a frog, do it first thing in the morning. Nothing worse will happen to you all day.', 'Bir kurbağa yemen gerekiyorsa, sabah ilk iş onu ye. Gün boyu başına daha kötüsü gelmez.')],
  [L('Rate the dread', 'Çekinmeyi puanla'), L('Five dots is the task you’d rather clean the oven than start. That one wins.', 'Beş nokta, başlamaktansa fırını temizlemeyi tercih edeceğin iştir. Kazanan o.')]]);

/* ---------- Brain Dump ---------- */
F.tool('brain-dump', (st) => {
  let phase = 0, t, items = [];
  const view = h('div.col', { style: { alignItems: 'center', width: '100%', gap: '18px' } });
  st.append(view);
  const B = [['do', L('Do', 'Yap'), 'var(--acc)'], ['later', L('Later', 'Sonra'), 'var(--fg)'], ['drop', L('Let go', 'Bırak'), 'var(--dim)']];
  const render = () => {
    view.innerHTML = '';
    if (phase === 0) {
      const big = h('div.mid.mono', { style: { fontFamily: 'var(--mono)' } }, '3:00');
      const ta = h('textarea.inp', { rows: 12, placeholder: L('Everything in your head. One thing per line. Don’t stop typing.', 'Kafandaki her şey. Her satıra bir şey. Yazmayı bırakma.'), style: { fontSize: '17px', lineHeight: 1.6, maxWidth: '720px', resize: 'vertical' } });
      const end = () => { t && t.pause(); items = ta.value.split('\n').map(x => x.trim()).filter(Boolean).map(x => ({ t: x, b: null })); if (!items.length) return; phase = 1; F.chime('soft'); render(); };
      let started = false;
      ta.oninput = () => { if (!started) { started = true; t = F.timer({ total: 180, onTick: s => big.textContent = F.fmt(s), onEnd: end }); t.start(); } };
      view.append(h('div.lbl', L('Starts when you start typing', 'Yazmaya başladığında başlar')), big, ta, h('button.btn.pri', { type: 'button', onclick: end }, L('I’m empty →', 'Boşaldım →')));
      setTimeout(() => ta.focus(), 50);
    } else if (phase === 1) {
      const i = items.findIndex(x => !x.b);
      if (i < 0) { phase = 2; return render(); }
      const card = h('div', { style: { width: '100%', maxWidth: '560px', minHeight: '160px', border: '1px solid var(--line2)', borderRadius: '20px', padding: '28px', display: 'grid', placeItems: 'center', textAlign: 'center', fontFamily: 'var(--serif)', fontSize: '28px', background: 'var(--bg2)' } }, items[i].t);
      const go = b => { items[i].b = b; card.animate([{ opacity: 1 }, { opacity: 0, transform: `translateX(${b === 'do' ? -60 : b === 'drop' ? 60 : 0}px)` }], { duration: 220 }).onfinish = render; };
      view.append(h('div.lbl', (i + 1) + ' / ' + items.length), card, h('div.row.c', B.map(([k, n]) => h('button.btn.lg' + (k === 'do' ? '.pri' : '.ghost'), { type: 'button', onclick: () => go(k) }, n))),
        h('div.note', L('Keys: 1 do · 2 later · 3 let go', 'Tuşlar: 1 yap · 2 sonra · 3 bırak')));
      view._go = go;
    } else {
      const cols = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: '14px', width: '100%' } },
        B.map(([k, n, c]) => h('div', h('div.lbl', { style: { color: c, marginBottom: '8px' } }, n + ' · ' + items.filter(x => x.b === k).length),
          h('ul.list', items.filter(x => x.b === k).map(x => h('li' + (k === 'drop' ? '.done' : ''), h('span.t', x.t)))))));
      const copy = h('button.btn', { type: 'button', onclick: () => { try { navigator.clipboard.writeText(B.filter(b => b[0] !== 'drop').map(([k, n]) => n + ':\n' + items.filter(x => x.b === k).map(x => '- ' + x.t).join('\n')).join('\n\n')); copy.textContent = L('Copied', 'Kopyalandı'); } catch (e) {} } }, L('Copy list', 'Listeyi kopyala'));
      view.append(h('div.mid', L('Lighter already.', 'Şimdiden hafifledin.')), cols, h('div.row.c', copy, h('button.btn.ghost', { type: 'button', onclick: () => { phase = 0; items = []; render(); } }, L('New dump', 'Yeni boşaltma'))));
    }
  };
  addEventListener('keydown', e => { if (phase === 1 && view._go && /^[123]$/.test(e.key)) view._go(['do', 'later', 'drop'][e.key - 1]); });
  render();
}, () => [[L('Open loops', 'Açık döngüler'), L('Unfinished thoughts keep running in the background. Writing them down tells your brain it can stop holding them.', 'Bitmemiş düşünceler arka planda çalışmaya devam eder. Onları yazmak beynine artık tutmak zorunda olmadığını söyler.')],
  [L('Nothing is saved', 'Hiçbir şey kaydedilmez'), L('Copy what you want to keep. Close the tab and the rest is gone.', 'Saklamak istediğini kopyala. Sekmeyi kapat, gerisi gider.')]]);

/* ---------- Timebox ---------- */
F.tool('timebox', (st) => {
  const all = F.store.get('timebox', {}), key = F.today();
  const cfg = F.store.get('timebox-cfg', { from: 8, to: 20 });
  const day = all[key] = all[key] || [];
  for (const k in all) if (k < F.today(new Date(Date.now() - 14 * 864e5))) delete all[k];
  const save = () => F.store.set('timebox', all);
  const SLOT = 36; // px per 30 min
  const wrap = h('div', { style: { position: 'relative', width: '100%', maxWidth: '640px' } });
  const now = h('div', { style: { position: 'absolute', left: '56px', right: 0, height: '2px', background: 'var(--acc)', zIndex: 3, pointerEvents: 'none' } }, h('span', { style: { position: 'absolute', left: '-6px', top: '-4px', width: '10px', height: '10px', borderRadius: '50%', background: 'var(--acc)' } }));
  const ask = (start) => {
    const name = prompt(L('What goes here?', 'Buraya ne geliyor?'));
    if (!name || !name.trim()) return;
    const len = +prompt(L('How many minutes? (30, 60, 90…)', 'Kaç dakika? (30, 60, 90…)'), '60') || 60;
    day.push({ s: start, l: Math.max(15, Math.min(480, len)), t: name.trim() }); save(); draw();
  };
  const draw = () => {
    wrap.innerHTML = '';
    const slots = (cfg.to - cfg.from) * 2;
    wrap.style.height = slots * SLOT + 'px';
    for (let i = 0; i < slots; i++) {
      const m = cfg.from * 60 + i * 30;
      wrap.append(h('div', { style: { position: 'absolute', top: i * SLOT + 'px', left: 0, right: 0, height: SLOT + 'px', borderTop: '1px solid ' + (i % 2 ? 'transparent' : 'var(--line)'), cursor: 'copy' }, onclick: () => ask(m) },
        i % 2 ? null : h('span.mono', { style: { fontSize: '11px', color: 'var(--dim)', position: 'absolute', top: '-8px', left: 0, background: 'var(--card)', paddingRight: '8px' } }, String(m / 60 | 0).padStart(2, '0') + ':00')));
    }
    day.forEach((b, i) => {
      const top = (b.s - cfg.from * 60) / 30 * SLOT, hh = b.l / 30 * SLOT;
      wrap.append(h('div', { style: { position: 'absolute', top: top + 2 + 'px', height: hh - 4 + 'px', left: '60px', right: '4px', borderRadius: '10px', background: b.d ? 'var(--bg2)' : 'var(--acc-soft)', borderLeft: '3px solid ' + (b.d ? 'var(--line2)' : 'var(--acc)'), padding: '6px 10px', zIndex: 2, display: 'flex', gap: '8px', alignItems: 'flex-start', overflow: 'hidden', fontSize: '14px' } },
        h('span', { style: { flex: 1, textDecoration: b.d ? 'line-through' : '', color: b.d ? 'var(--dim)' : '' } }, h('b', { style: { fontWeight: 500 } }, b.t), h('span.mono', { style: { color: 'var(--mut)', fontSize: '11px', marginLeft: '8px' } }, F.hm(new Date(2000, 0, 1, 0, b.s)) + '–' + F.hm(new Date(2000, 0, 1, 0, b.s + b.l)))),
        h('button.x', { type: 'button', onclick: e => { e.stopPropagation(); b.d = !b.d; save(); draw(); } }, '✓'),
        h('button.x', { type: 'button', onclick: e => { e.stopPropagation(); day.splice(i, 1); save(); draw(); } }, '×')));
    });
    wrap.append(now); tick();
  };
  const tick = () => { const n = new Date(), m = n.getHours() * 60 + n.getMinutes() - cfg.from * 60; now.style.display = m < 0 || m > (cfg.to - cfg.from) * 60 ? 'none' : ''; now.style.top = m / 30 * SLOT + 'px'; };
  setInterval(tick, 30000);
  const hr = (k, lbl) => { const s = h('select.inp', { style: { width: '100px' } }); for (let i = 0; i <= 24; i++) s.append(h('option', { value: i, selected: i === cfg[k] }, String(i).padStart(2, '0') + ':00')); s.onchange = () => { cfg[k] = +s.value; if (cfg.to <= cfg.from) cfg.to = Math.min(24, cfg.from + 1); F.store.set('timebox-cfg', cfg); draw(); }; return h('label.f', lbl, s); };
  st.style.justifyContent = 'flex-start';
  st.append(h('div.row.c', hr('from', L('From', 'Başlangıç')), hr('to', L('To', 'Bitiş')), h('button.btn.sm.ghost', { type: 'button', style: { alignSelf: 'flex-end' }, onclick: () => { if (confirm(L('Clear today?', 'Bugünü temizle?'))) { day.length = 0; save(); draw(); } } }, L('Clear day', 'Günü temizle'))),
    h('div.note', L('Click any slot to add a block.', 'Blok eklemek için herhangi bir aralığa tıkla.')), wrap);
  draw();
}, () => [[L('Parkinson’s law', 'Parkinson yasası'), L('Work expands to fill the time available. A box gives it walls.', 'İş, kendisine ayrılan süreyi dolduracak kadar genişler. Bir kutu ona duvar verir.')],
  [L('Leave gaps', 'Boşluk bırak'), L('Plan 70% of the day. The rest is for the things you didn’t see coming.', 'Günün %70’ini planla. Geri kalanı beklemediğin şeyler için.')]]);

/* ---------- Interstitial Log ---------- */
F.tool('log', (st) => {
  const all = F.store.get('log', {}), key = F.today();
  const day = all[key] = all[key] || [];
  const save = () => F.store.set('log', all);
  const inp = h('input.inp', { placeholder: L('Now I’m going to… (Enter)', 'Şimdi şunu yapacağım… (Enter)'), style: { fontSize: '18px' } });
  const ul = h('ul.list');
  const dur = ms => { const m = Math.round(ms / 6e4); return m < 60 ? m + L('m', 'dk') : (m / 60 | 0) + L('h ', 's ') + (m % 60) + L('m', 'dk'); };
  const draw = () => {
    ul.innerHTML = '';
    day.slice().reverse().forEach((e, ri) => {
      const i = day.length - 1 - ri, next = day[i + 1], d = (next ? next.at : Date.now()) - e.at;
      ul.append(h('li', h('span.mono', { style: { color: 'var(--acc)', fontSize: '13px' } }, F.hm(new Date(e.at))), h('span.t', e.t), h('span.mono.mut', { style: { fontSize: '12px' } }, (next ? '' : '▸ ') + dur(d)),
        h('button.x', { type: 'button', onclick: () => { day.splice(i, 1); save(); draw(); } }, '×')));
    });
  };
  inp.onkeydown = e => { if (e.key === 'Enter' && inp.value.trim()) { day.push({ at: Date.now(), t: inp.value.trim() }); inp.value = ''; save(); draw(); F.chime('tick'); } };
  const exp = h('button.btn.sm', { type: 'button', onclick: () => { try { navigator.clipboard.writeText(day.map((e, i) => F.hm(new Date(e.at)) + '  ' + e.t + '  (' + dur((day[i + 1] ? day[i + 1].at : Date.now()) - e.at) + ')').join('\n')); exp.textContent = L('Copied', 'Kopyalandı'); } catch (er) {} } }, L('Copy today', 'Bugünü kopyala'));
  st.style.justifyContent = 'flex-start';
  st.append(h('div.lbl', new Date().toLocaleDateString(F.lang, { weekday: 'long', day: 'numeric', month: 'long' })), h('div.w100', inp), ul,
    h('div.row.c', exp, h('button.btn.sm.ghost', { type: 'button', onclick: () => { if (confirm(L('Clear today’s log?', 'Bugünün kaydı silinsin mi?'))) { day.length = 0; save(); draw(); } } }, L('Clear', 'Temizle'))));
  draw(); setInterval(draw, 60000); setTimeout(() => inp.focus(), 50);
}, () => [[L('Between tasks', 'İşlerin arasında'), L('Before switching, write one line about what you’re starting. It turns autopilot into a decision.', 'Geçiş yapmadan önce başladığın şey hakkında bir satır yaz. Otomatik pilotu bir karara dönüştürür.')],
  [L('Kept for today', 'Bugün için saklanır'), L('Each day gets its own log, stored in your browser only.', 'Her günün kendi kaydı olur, sadece tarayıcında saklanır.')]]);
})();
