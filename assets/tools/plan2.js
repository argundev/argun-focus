(() => {
const { h, L } = F;
const addInput = (ph, onAdd, extra = {}) => { const i = h('input.inp', Object.assign({ placeholder: ph, enterkeyhint: 'done' }, extra)); i.onkeydown = e => { if (e.key === 'Enter' && i.value.trim()) { onAdd(i.value.trim()); i.value = ''; } }; return i; };

/* ---------- Kanban ---------- */
F.tool('kanban', (st) => {
  const s = F.store.get('kanban', { c: [[], [], []], wip: 3 });
  const save = () => F.store.set('kanban', s);
  const C = [L('To do', 'Yapılacak'), L('Doing', 'Yapılıyor'), L('Done', 'Bitti')];
  st.style.alignItems = 'stretch'; st.style.justifyContent = 'flex-start';
  const board = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,240px),1fr))', gap: '12px', width: '100%' } });
  let drag = null;
  const draw = () => {
    board.innerHTML = '';
    C.forEach((name, ci) => {
      const over = ci === 1 && s.c[1].length > s.wip;
      const col = h('div.box', { style: { minHeight: '260px', display: 'flex', flexDirection: 'column', gap: '8px', borderColor: over ? 'var(--bad)' : '' } },
        h('div.row', { style: { justifyContent: 'space-between' } }, h('b', { style: { font: '400 22px var(--serif)' } }, name), h('span.tag', s.c[ci].length + (ci === 1 ? ' / ' + s.wip : ''))),
        s.c[ci].map((t, ti) => h('div', { draggable: 'true', ondragstart: () => drag = [ci, ti], style: { background: 'var(--card)', border: '1px solid var(--line)', borderRadius: '10px', padding: '10px 10px 8px', fontSize: '15px', cursor: 'grab', textDecoration: ci === 2 ? 'line-through' : '', color: ci === 2 ? 'var(--mut)' : '' } },
          h('div', { style: { overflowWrap: 'anywhere' } }, t),
          h('div.row', { style: { justifyContent: 'flex-end', gap: '2px', marginTop: '4px' } },
            ci > 0 ? h('button.x', { type: 'button', onclick: () => mv(ci, ti, ci - 1) }, '←') : null,
            ci < 2 ? h('button.x', { type: 'button', onclick: () => mv(ci, ti, ci + 1) }, '→') : null,
            h('button.x', { type: 'button', onclick: () => { s.c[ci].splice(ti, 1); save(); draw(); } }, '×')))),
        ci === 0 ? h('div', { style: { marginTop: 'auto' } }, addInput('+ ' + L('Add a card', 'Kart ekle'), v => { s.c[0].push(v); save(); draw(); }, { style: { padding: '8px 12px', fontSize: '15px' } })) : null,
        ci === 2 && s.c[2].length ? F.btn(L('Clear done', 'Bitenleri temizle'), () => { s.c[2] = []; save(); draw(); }, '.sm.ghost') : null);
      col.ondragover = e => e.preventDefault(); col.ondrop = e => { e.preventDefault(); if (drag) mv(drag[0], drag[1], ci); drag = null; };
      board.append(col);
    });
  };
  const mv = (a, i, b) => { s.c[b].push(s.c[a].splice(i, 1)[0]); if (b === 2) F.chime('soft'); save(); draw(); };
  const wip = h('input.inp', { type: 'number', min: 1, max: 9, value: s.wip, style: { width: '70px', padding: '6px 10px' } }); wip.onchange = () => { s.wip = Math.max(1, +wip.value || 3); save(); draw(); };
  st.append(board, h('div.row.c', h('label.chk', { style: { fontSize: '14px' } }, L('Work-in-progress limit', 'Devam eden iş sınırı'), wip)));
  draw();
}, () => [[L('Limit WIP', 'Devam edeni sınırla'), L('The middle column is the one that matters. Keep it short and things actually get finished.', 'Önemli olan ortadaki sütun. Kısa tut, işler gerçekten bitsin.')]]);

/* ---------- Top Three ---------- */
F.tool('top-three', (st) => {
  const { d, save } = F.day('top3', { t: ['', '', ''], ok: [0, 0, 0] });
  const rows = h('div.col', { style: { width: '100%', maxWidth: '620px', gap: '14px' } });
  const msg = h('div.mid', { style: { textAlign: 'center', minHeight: '1.1em' } });
  const draw = () => {
    rows.innerHTML = '';
    d.t.forEach((t, i) => {
      const inp = h('input.inp', { value: t, placeholder: [L('The big one', 'Büyük olan'), L('The important one', 'Önemli olan'), L('The nice one', 'Güzel olan')][i], style: { fontFamily: 'var(--serif)', fontSize: '22px', border: 0, borderBottom: '1px solid var(--line2)', borderRadius: 0, background: 'transparent', padding: '10px 2px', textDecoration: d.ok[i] ? 'line-through' : '', color: d.ok[i] ? 'var(--dim)' : '' } });
      inp.onchange = () => { d.t[i] = inp.value; save(); };
      const ck = h('button', { type: 'button', style: { width: '40px', height: '40px', flex: 'none', borderRadius: '50%', border: '1.5px solid ' + (d.ok[i] ? 'var(--acc)' : 'var(--line2)'), background: d.ok[i] ? 'var(--acc)' : 'transparent', color: 'var(--acc-ink)', cursor: 'pointer', fontSize: '18px' } }, d.ok[i] ? '✓' : String(i + 1));
      ck.onclick = () => { if (!d.t[i].trim()) return inp.focus(); d.ok[i] = d.ok[i] ? 0 : 1; save(); if (d.ok[i]) F.chime(d.ok.every(Boolean) ? 'end' : 'soft'); draw(); };
      rows.append(h('div.row', { style: { flexWrap: 'nowrap', gap: '14px' } }, ck, inp));
    });
    const n = d.ok.reduce((a, b) => a + b, 0);
    msg.textContent = n === 3 ? L('That’s a good day. Everything else is a bonus.', 'Bu iyi bir gün. Geri kalan her şey bonus.') : '';
  };
  st.append(h('div.lbl', new Date().toLocaleDateString(F.lang, { weekday: 'long', day: 'numeric', month: 'long' })), h('div.mid', { style: { textAlign: 'center' } }, L('Today will be good if…', 'Bugün iyi geçecek, eğer…')), rows, msg);
  draw();
}, () => [[L('Three is a promise you can keep', 'Üç, tutabileceğin bir söz'), L('Ten goals is a wish. Three is a plan. Write them before you open email.', 'On hedef bir dilektir. Üç bir plandır. E-postayı açmadan önce yaz.')]]);

/* ---------- Shutdown Ritual ---------- */
F.tool('shutdown', (st) => {
  const def = [L('Check email and messages one last time', 'E-posta ve mesajlara son kez bak'), L('Capture any open loops on a list', 'Açık kalan işleri bir listeye yaz'), L('Look at tomorrow’s calendar', 'Yarının takvimine bak'), L('Choose tomorrow’s first task', 'Yarının ilk işini seç'), L('Close every tab and app', 'Tüm sekme ve uygulamaları kapat'), L('Tidy the desk', 'Masayı topla')];
  const items = F.store.get('shutItems', def);
  const { d, save } = F.day('shut', { ok: [] });
  const ul = h('ul.list'), fin = h('div.col.hide', { style: { alignItems: 'center', gap: '10px' } }, h('div.big', { style: { fontSize: 'clamp(40px,10vw,84px)' } }, L('Shutdown complete.', 'Kapanış tamam.')), h('div.note', L('Say it out loud. Your workday is over.', 'Yüksek sesle söyle. İş günün bitti.')));
  const draw = () => {
    ul.innerHTML = '';
    items.forEach((t, i) => ul.append(h('li' + (d.ok.includes(i) ? '.done' : ''), { style: { cursor: 'pointer' }, onclick: () => { d.ok.includes(i) ? d.ok.splice(d.ok.indexOf(i), 1) : d.ok.push(i); save(); F.chime('tick'); draw(); } },
      h('span', { style: { width: '22px', height: '22px', borderRadius: '6px', border: '1.5px solid var(--line2)', display: 'grid', placeItems: 'center', background: d.ok.includes(i) ? 'var(--acc)' : '', color: 'var(--acc-ink)', flex: 'none' } }, d.ok.includes(i) ? '✓' : ''),
      h('span.t', t), h('button.x', { type: 'button', onclick: e => { e.stopPropagation(); items.splice(i, 1); d.ok = []; F.store.set('shutItems', items); save(); draw(); } }, '×'))));
    const all = items.length && items.every((_, i) => d.ok.includes(i));
    fin.classList.toggle('hide', !all); if (all && !draw.done) { draw.done = 1; F.bowl(196); }
  };
  st.append(ul, addInput('+ ' + L('Add your own step', 'Kendi adımını ekle'), v => { items.push(v); F.store.set('shutItems', items); draw(); }, { style: { maxWidth: '560px' } }), fin,
    F.btn(L('Reset to defaults', 'Varsayılana dön'), () => { items.splice(0, items.length, ...def); d.ok = []; F.store.set('shutItems', items); save(); draw(); }, '.sm.ghost'));
  draw();
}, () => [[L('Why ritualise it', 'Neden ritüel'), L('Without a clear end, your brain keeps working in the background all evening. A ritual tells it: you can stop now.', 'Net bir son olmadan beynin bütün akşam arka planda çalışır. Bir ritüel ona şunu söyler: artık durabilirsin.')]]);

/* ---------- Ivy Lee ---------- */
F.tool('ivy-lee', (st) => {
  const s = F.store.get('ivy', { list: [] });
  const save = () => F.store.set('ivy', s);
  const ul = h('ol.list'), cur = h('div.mid', { style: { textAlign: 'center', minHeight: '1.1em' } });
  const draw = () => {
    ul.innerHTML = '';
    s.list.forEach((it, i) => ul.append(h('li' + (it.d ? '.done' : ''), { style: { borderColor: s.list.findIndex(x => !x.d) === i ? 'var(--acc)' : '' } },
      h('span.mono', { style: { color: 'var(--acc)', width: '18px' } }, i + 1), h('span.t', it.t),
      h('button.x', { type: 'button', onclick: () => { if (i > 0) { [s.list[i - 1], s.list[i]] = [s.list[i], s.list[i - 1]]; save(); draw(); } } }, '↑'),
      h('button.x', { type: 'button', onclick: () => { it.d = !it.d; if (it.d) F.chime('soft'); save(); draw(); } }, '✓'),
      h('button.x', { type: 'button', onclick: () => { s.list.splice(i, 1); save(); draw(); } }, '×'))));
    const nx = s.list.find(x => !x.d); cur.textContent = nx ? L('Now: ', 'Şimdi: ') + nx.t : s.list.length ? L('All six done. Rare and wonderful.', 'Altısı da bitti. Nadir ve harika.') : '';
    inp.disabled = s.list.length >= 6; inp.placeholder = s.list.length >= 6 ? L('Six is the limit. That’s the method.', 'Sınır altı. Yöntem bu.') : L('Task ', 'İş ') + (s.list.length + 1) + ' / 6';
  };
  const inp = addInput('', v => { if (s.list.length < 6) { s.list.push({ t: v, d: false }); save(); draw(); } }, { style: { maxWidth: '560px' } });
  st.append(cur, h('div.w100', inp), ul, h('div.row.c', F.btn(L('Carry unfinished to tomorrow', 'Bitmeyenleri yarına taşı'), () => { s.list = s.list.filter(x => !x.d); save(); draw(); }, '.sm'), F.btn(L('Clear', 'Temizle'), () => { s.list = []; save(); draw(); }, '.sm.ghost')));
  draw();
}, () => [[L('A 100-year-old method', '100 yıllık bir yöntem'), L('At the end of each day, write the six most important tasks for tomorrow in order of importance. Work only on the first until it is done.', 'Her günün sonunda yarının en önemli altı işini önem sırasına göre yaz. Bitene kadar sadece ilkiyle uğraş.')]]);

/* ---------- Impact / Effort ---------- */
F.tool('impact-effort', (st) => {
  const s = F.store.get('impact', []);
  const save = () => F.store.set('impact', s);
  const plot = h('div', { style: { position: 'relative', width: '100%', maxWidth: '560px', aspectRatio: '1', border: '1px solid var(--line2)', borderRadius: '16px', overflow: 'hidden', touchAction: 'none' } });
  const Q = [[L('Quick wins', 'Hızlı kazanımlar'), 0, 0, 'var(--acc-soft)'], [L('Big projects', 'Büyük projeler'), 1, 0, ''], [L('Fill-ins', 'Ara işler'), 0, 1, ''], [L('Thankless', 'Nankör işler'), 1, 1, 'rgba(128,128,128,.06)']];
  const draw = () => {
    plot.innerHTML = '';
    Q.forEach(([n, x, y, bg]) => plot.append(h('div', { style: { position: 'absolute', left: x * 50 + '%', top: y * 50 + '%', width: '50%', height: '50%', background: bg, borderRight: x ? '' : '1px dashed var(--line2)', borderBottom: y ? '' : '1px dashed var(--line2)', padding: '10px' } }, h('span.tag', n))));
    plot.append(h('span.tag', { style: { position: 'absolute', bottom: '6px', left: '50%', transform: 'translateX(-50%)' } }, L('effort →', 'efor →')), h('span.tag', { style: { position: 'absolute', left: '6px', top: '50%', transform: 'rotate(-90deg) translateX(-50%)', transformOrigin: 'left top' } }, L('impact →', 'etki →')));
    s.forEach((it, i) => {
      const dot = h('div', { style: { position: 'absolute', left: it.x * 100 + '%', top: (1 - it.y) * 100 + '%', transform: 'translate(-50%,-50%)', background: 'var(--card)', border: '1px solid var(--acc)', borderRadius: '999px', padding: '4px 10px', fontSize: '13px', whiteSpace: 'nowrap', cursor: 'grab', maxWidth: '45%', overflow: 'hidden', textOverflow: 'ellipsis', touchAction: 'none' } }, it.t);
      dot.onpointerdown = e => { dot.setPointerCapture(e.pointerId); const r = plot.getBoundingClientRect();
        dot.onpointermove = ev => { it.x = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)); it.y = Math.max(0, Math.min(1, 1 - (ev.clientY - r.top) / r.height)); dot.style.left = it.x * 100 + '%'; dot.style.top = (1 - it.y) * 100 + '%'; };
        dot.onpointerup = () => { dot.onpointermove = null; save(); }; };
      dot.ondblclick = () => { s.splice(i, 1); save(); draw(); };
      plot.append(dot);
    });
  };
  st.append(plot, h('div.w100', addInput(L('Add a task, then drag it into place', 'Bir iş ekle, sonra yerine sürükle'), v => { s.push({ t: v, x: .5, y: .5 }); save(); draw(); })),
    h('div.note', L('Double-click a task to remove it.', 'Kaldırmak için işe çift tıkla.')), F.btn(L('Clear all', 'Hepsini temizle'), () => { s.length = 0; save(); draw(); }, '.sm.ghost'));
  draw();
}, () => [[L('Start top left', 'Sol üstten başla'), L('High impact, low effort. There are always a few hiding in a long list.', 'Yüksek etki, düşük efor. Uzun bir listede her zaman birkaç tane saklanır.')]]);

/* ---------- Weekly Review ---------- */
F.tool('weekly-review', (st) => {
  const Q = [L('What went well this week?', 'Bu hafta ne iyi gitti?'), L('What didn’t, and why?', 'Ne iyi gitmedi, neden?'), L('What did I learn?', 'Ne öğrendim?'), L('What am I avoiding?', 'Neden kaçıyorum?'), L('Which open loops can I close or drop?', 'Hangi açık işleri kapatabilir ya da bırakabilirim?'),
    L('Who do I need to follow up with?', 'Kime geri dönmem gerekiyor?'), L('What’s on the calendar next week?', 'Gelecek hafta takvimde ne var?'), L('What is the one thing for next week?', 'Gelecek haftanın tek şeyi ne?'), L('What will I say no to?', 'Neye hayır diyeceğim?'), L('How do I want to feel on Friday?', 'Cuma günü nasıl hissetmek istiyorum?')];
  const wk = (() => { const d = new Date(); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return F.today(d); })();
  const all = F.store.get('weekly', {}); const a = all[wk] = all[wk] || {};
  let i = 0;
  const q = h('div.mid', { style: { textAlign: 'center', maxWidth: '680px' } }), n = h('div.lbl'), bar = h('div.prog', h('i'));
  const ta = h('textarea.inp', { rows: 6, style: { maxWidth: '680px', fontSize: '17px' } });
  const show = () => { n.textContent = (i + 1) + ' / ' + Q.length; q.textContent = Q[i]; ta.value = a[i] || ''; bar.firstChild.style.width = ((i + 1) / Q.length * 100) + '%'; ta.focus({ preventScroll: true }); };
  ta.oninput = () => { a[i] = ta.value; F.store.set('weekly', all); };
  const exp = () => { try { navigator.clipboard.writeText(L('Weekly review · ', 'Haftalık değerlendirme · ') + wk + '\n\n' + Q.map((x, k) => x + '\n' + (a[k] || '—')).join('\n\n')); } catch (e) {} };
  st.append(h('div.lbl', L('Week of ', 'Hafta: ') + wk), h('div.w100', { style: { maxWidth: '680px' } }, bar), n, q, ta,
    h('div.row.c', F.btn('←', () => { if (i > 0) { i--; show(); } }, '.ghost'), F.btn(L('Next', 'Sonraki') + ' →', () => { if (i < Q.length - 1) { i++; show(); } else { F.chime('end'); q.textContent = L('Week reviewed. Enjoy the weekend.', 'Hafta değerlendirildi. Hafta sonunun tadını çıkar.'); } }, '.pri'), F.btn(L('Copy all', 'Hepsini kopyala'), exp, '.ghost')));
  show();
}, () => [[L('Fridays, 30 minutes', 'Cuma, 30 dakika'), L('The review is where a pile of tasks turns back into a plan. Answers are saved per week.', 'Değerlendirme, iş yığınının yeniden plana dönüştüğü yerdir. Cevaplar haftaya göre saklanır.')]]);

/* ---------- Task Breakdown ---------- */
F.tool('breakdown', (st) => {
  const s = F.store.get('breakdown', { t: '', kids: [] });
  const save = () => F.store.set('breakdown', s);
  const root = h('div.w100', { style: { maxWidth: '640px' } });
  const first = h('div.mid', { style: { textAlign: 'center', minHeight: '1.1em' } });
  const node = (n, depth) => {
    const kids = h('div', { style: { marginLeft: depth ? '18px' : 0, borderLeft: depth ? '1px solid var(--line2)' : '', paddingLeft: depth ? '12px' : 0 } });
    const inp = h('input.inp', { value: n.t, placeholder: depth ? L('Smaller step', 'Daha küçük adım') : L('The big, scary task', 'Büyük, korkutucu iş'), style: { padding: '8px 12px', fontSize: depth ? '15px' : '19px', fontFamily: depth ? '' : 'var(--serif)', textDecoration: n.d ? 'line-through' : '' } });
    inp.oninput = () => { n.t = inp.value; save(); hint(); };
    const row = h('div.row', { style: { flexWrap: 'nowrap', gap: '4px', margin: '6px 0' } }, inp,
      h('button.x', { type: 'button', title: L('Split', 'Böl'), onclick: () => { n.kids = n.kids || []; n.kids.push({ t: '', kids: [] }); save(); draw(); } }, '＋'),
      depth ? h('button.x', { type: 'button', onclick: () => { n.d = !n.d; save(); draw(); } }, '✓') : null);
    kids.append(row); (n.kids || []).forEach(k => kids.append(node(k, depth + 1)));
    return kids;
  };
  const leaf = n => (n.kids && n.kids.length) ? n.kids.map(leaf).find(Boolean) : (!n.d && n.t ? n : null);
  const hint = () => { const l = s.kids.length ? leaf(s) : null; first.textContent = l && l !== s ? L('First step: ', 'İlk adım: ') + l.t : ''; };
  const draw = () => { root.innerHTML = ''; root.append(node(s, 0)); hint(); };
  st.append(first, root, h('div.row.c', F.btn(L('New breakdown', 'Yeni parçalama'), () => { s.t = ''; s.kids = []; save(); draw(); }, '.sm.ghost')), h('div.note', L('Press ＋ to split any step. Keep going until the first step takes under five minutes.', 'Herhangi bir adımı bölmek için ＋’ya bas. İlk adım beş dakikadan kısa sürene kadar devam et.')));
  draw();
}, () => [[L('Make it tiny', 'Minicik yap'), L('“Write report” is a project. “Open a blank doc and type the title” is a task you can start right now.', '“Rapor yaz” bir projedir. “Boş belge aç ve başlığı yaz” hemen başlayabileceğin bir iştir.')]]);

/* ---------- Pros & Cons ---------- */
F.tool('pros-cons', (st) => {
  const s = F.store.get('pros', { q: '', p: [], c: [] });
  const save = () => F.store.set('pros', s);
  const q = h('input.inp', { value: s.q, placeholder: L('Should I…?', 'Şunu yapmalı mıyım…?'), style: { fontFamily: 'var(--serif)', fontSize: '22px', textAlign: 'center' } }); q.oninput = () => { s.q = q.value; save(); };
  const verdict = h('div.mid', { style: { textAlign: 'center' } }), meter = h('div.prog', h('i'));
  const col = (k, title, colr) => {
    const ul = h('ul.list');
    const wrap = h('div.box', h('div.row', { style: { justifyContent: 'space-between', marginBottom: '8px' } }, h('b', { style: { font: '400 22px var(--serif)', color: colr } }, title), h('span.tag', '')), ul, h('div', { style: { marginTop: '8px' } }, addInput('+ ' + L('Add', 'Ekle'), v => { s[k].push({ t: v, w: 3 }); save(); draw(); }, { style: { padding: '8px 12px', fontSize: '15px' } })));
    wrap.draw = () => { ul.innerHTML = ''; s[k].forEach((it, i) => ul.append(h('li', h('span.t', it.t), h('select.inp', { style: { width: '62px', padding: '4px 6px' }, onchange: e => { it.w = +e.target.value; save(); draw(); } }, [1, 2, 3, 4, 5].map(n => h('option', { value: n, selected: n === it.w }, '×' + n))), h('button.x', { type: 'button', onclick: () => { s[k].splice(i, 1); save(); draw(); } }, '×')))); wrap.querySelector('.tag').textContent = s[k].reduce((a, x) => a + x.w, 0); };
    return wrap;
  };
  const P = col('p', L('Pros', 'Artılar'), 'var(--ok)'), C = col('c', L('Cons', 'Eksiler'), 'var(--bad)');
  const draw = () => {
    P.draw(); C.draw(); const a = s.p.reduce((x, y) => x + y.w, 0), b = s.c.reduce((x, y) => x + y.w, 0);
    meter.firstChild.style.width = (a + b ? a / (a + b) * 100 : 50) + '%';
    verdict.textContent = !a && !b ? '' : a > b * 1.3 ? L('Leaning yes.', 'Evet’e yakın.') : b > a * 1.3 ? L('Leaning no.', 'Hayır’a yakın.') : L('Too close to call — what does your gut say?', 'Çok yakın — içgüdün ne diyor?');
  };
  st.append(h('div.w100', { style: { maxWidth: '680px' } }, q), h('div.grid2', { style: { maxWidth: '760px' } }, P, C), h('div.w100', meter), verdict,
    F.btn(L('New decision', 'Yeni karar'), () => { s.q = ''; s.p = []; s.c = []; q.value = ''; save(); draw(); }, '.sm.ghost'));
  draw();
}, () => [[L('The gut check', 'İçgüdü kontrolü'), L('If the verdict disappoints you, that feeling is data too. You already knew what you wanted.', 'Sonuç seni hayal kırıklığına uğratıyorsa, o his de bir veridir. Ne istediğini zaten biliyordun.')]]);

/* ---------- Decision Wheel ---------- */
F.tool('spin', (st) => {
  const s = F.store.get('spin', [L('Write', 'Yaz'), L('Read', 'Oku'), L('Walk', 'Yürü'), L('Email', 'E-posta')]);
  const save = () => F.store.set('spin', s);
  const cv = h('canvas', { style: { width: 'min(380px,80vw)', height: 'min(380px,80vw)', cursor: 'pointer' } }), ctx = cv.getContext('2d');
  let ang = 0, vel = 0, spinning = false, lastIdx = -1;
  const res = h('div.mid', { style: { textAlign: 'center', minHeight: '1.1em' } });
  const cols = () => ['--acc', '--fg', '--mut', '--line2'].map(F.css);
  const draw = () => {
    const d = devicePixelRatio || 1, r = cv.getBoundingClientRect(); if (cv.width !== (r.width * d | 0)) { cv.width = r.width * d; cv.height = r.height * d; }
    ctx.setTransform(d, 0, 0, d, 0, 0); const W = r.width, R = W / 2 - 6, n = Math.max(1, s.length), c = cols();
    ctx.clearRect(0, 0, W, W);
    for (let i = 0; i < n; i++) {
      const a0 = ang + i / n * Math.PI * 2, a1 = a0 + Math.PI * 2 / n;
      ctx.fillStyle = i % 2 ? F.css('--bg2') : F.css('--card'); ctx.beginPath(); ctx.moveTo(W / 2, W / 2); ctx.arc(W / 2, W / 2, R, a0, a1); ctx.fill();
      ctx.strokeStyle = F.css('--line2'); ctx.stroke();
      ctx.save(); ctx.translate(W / 2, W / 2); ctx.rotate(a0 + Math.PI / n); ctx.fillStyle = F.css('--fg'); ctx.font = '500 15px ' + F.css('--sans'); ctx.textAlign = 'right'; ctx.fillText((s[i] || '').slice(0, 18), R - 14, 5); ctx.restore();
    }
    ctx.fillStyle = F.css('--acc'); ctx.beginPath(); ctx.moveTo(W - 2, W / 2 - 10); ctx.lineTo(W - 2, W / 2 + 10); ctx.lineTo(W - 26, W / 2); ctx.fill();
    ctx.fillStyle = F.css('--fg'); ctx.beginPath(); ctx.arc(W / 2, W / 2, 6, 0, 7); ctx.fill();
  };
  const idx = () => { const n = s.length, a = ((-ang) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2); return Math.floor(a / (Math.PI * 2) * n) % n; };
  const loop = () => { if (spinning) { ang += vel; vel *= .985; const k = idx(); if (k !== lastIdx) { lastIdx = k; F.tone(1200, .03, .04, 'triangle'); } if (vel < .002) { spinning = false; res.textContent = '→ ' + s[idx()]; F.chime('soft'); } } draw(); requestAnimationFrame(loop); };
  const go = () => { if (spinning || s.length < 2) return; F.ac(); vel = F.rand(.25, .4); spinning = true; res.textContent = ''; };
  cv.onclick = go;
  const ul = h('div.tbar');
  const drawList = () => { ul.innerHTML = ''; s.forEach((t, i) => ul.append(h('button.chip', { type: 'button', onclick: () => { s.splice(i, 1); save(); drawList(); } }, t + ' ×'))); };
  st.append(cv, res, F.btn(L('Spin', 'Çevir'), go, '.pri.lg'), h('div.w100', addInput(L('Add an option', 'Seçenek ekle'), v => { s.push(v); save(); drawList(); })), ul);
  drawList(); loop();
}, () => [[L('The coin-flip trick', 'Yazı-tura numarası'), L('While it spins, notice which option you’re secretly hoping for. Sometimes that’s the real answer.', 'Dönerken hangi seçeneği gizlice umduğunu fark et. Bazen asıl cevap odur.')]]);

/* ---------- Habit Tracker ---------- */
F.tool('habits', (st) => {
  const s = F.store.get('habits', { list: [L('Read 10 pages', '10 sayfa oku'), L('No phone before 9', '9’dan önce telefon yok'), L('Deep work', 'Derin çalışma')], log: {} });
  const save = () => F.store.set('habits', s);
  let off = 0;
  const tbl = h('div', { style: { width: '100%', maxWidth: '720px', overflowX: 'auto' } });
  const wkLab = h('div.lbl');
  const draw = () => {
    const mon = new Date(); mon.setHours(12); mon.setDate(mon.getDate() - (mon.getDay() + 6) % 7 + off * 7);
    const days = [...Array(7)].map((_, i) => new Date(+mon + i * 864e5));
    wkLab.textContent = days[0].toLocaleDateString(F.lang, { day: 'numeric', month: 'short' }) + ' – ' + days[6].toLocaleDateString(F.lang, { day: 'numeric', month: 'short' });
    const g = h('div', { style: { display: 'grid', gridTemplateColumns: 'minmax(110px,1fr) repeat(7,minmax(34px,44px)) 30px', gap: '6px', alignItems: 'center', minWidth: '420px' } });
    g.append(h('span'), ...days.map(d => h('span.tag', { style: { textAlign: 'center', color: F.today(d) === F.today() ? 'var(--acc)' : '' } }, d.toLocaleDateString(F.lang, { weekday: 'narrow' }) + d.getDate())), h('span'));
    s.list.forEach((name, hi) => {
      const streak = (() => { let n = 0; for (let i = 0; i < 365; i++) { const k = F.today(new Date(Date.now() - i * 864e5)); if ((s.log[k] || []).includes(name)) n++; else if (i) break; } return n; })();
      g.append(h('span', { style: { fontSize: '15px', overflowWrap: 'anywhere' } }, name, streak > 1 ? h('span.mono', { style: { color: 'var(--acc)', fontSize: '11px', marginLeft: '6px' } }, '🔥' + streak) : null));
      days.forEach(d => { const k = F.today(d), on = (s.log[k] || []).includes(name), fut = d > new Date();
        g.append(h('button', { type: 'button', disabled: fut, style: { aspectRatio: '1', borderRadius: '10px', border: '1px solid var(--line2)', background: on ? 'var(--acc)' : 'transparent', color: 'var(--acc-ink)', cursor: fut ? 'default' : 'pointer', opacity: fut ? .3 : 1, fontSize: '16px' },
          onclick: () => { const l = s.log[k] = s.log[k] || []; on ? l.splice(l.indexOf(name), 1) : (l.push(name), F.chime('tick')); save(); draw(); } }, on ? '✓' : '')); });
      g.append(h('button.x', { type: 'button', onclick: () => { if (confirm(L('Remove habit?', 'Alışkanlık silinsin mi?'))) { s.list.splice(hi, 1); save(); draw(); } } }, '×'));
    });
    tbl.innerHTML = ''; tbl.append(g);
  };
  st.append(h('div.row.c', F.btn('←', () => { off--; draw(); }, '.sm.ghost'), wkLab, F.btn('→', () => { if (off < 0) { off++; draw(); } }, '.sm.ghost')), tbl,
    h('div.w100', addInput('+ ' + L('New habit', 'Yeni alışkanlık'), v => { if (!s.list.includes(v)) { s.list.push(v); save(); draw(); } })));
  draw();
}, () => [[L('Make it obvious', 'Görünür kıl'), L('A habit you can see is a habit you remember. Tick it the moment you do it.', 'Görebildiğin alışkanlığı hatırlarsın. Yaptığın anda işaretle.')]]);

/* ---------- 1-3-5 ---------- */
F.tool('one-three-five', (st) => {
  const { d, save } = F.day('135', { b: [''], m: ['', '', ''], s: ['', '', '', '', ''], ok: {} });
  const sec = (k, title, size) => h('div.w100', { style: { maxWidth: '620px' } }, h('div.lbl', { style: { margin: '6px 0' } }, title),
    d[k].map((t, i) => { const id = k + i, inp = h('input.inp', { value: t, style: { padding: '8px 12px', fontSize: size, textDecoration: d.ok[id] ? 'line-through' : '', color: d.ok[id] ? 'var(--dim)' : '' } }); inp.onchange = () => { d[k][i] = inp.value; save(); };
      const c = h('input', { type: 'checkbox', checked: !!d.ok[id], style: { accentColor: 'var(--acc)', width: '20px', height: '20px', flex: 'none' }, onchange: e => { d.ok[id] = e.target.checked; inp.style.textDecoration = e.target.checked ? 'line-through' : ''; inp.style.color = e.target.checked ? 'var(--dim)' : ''; save(); upd(); if (e.target.checked) F.chime('tick'); } });
      return h('div.row', { style: { flexWrap: 'nowrap', margin: '6px 0' } }, c, inp); }));
  const bar = h('div.prog', h('i')), pct = h('div.lbl');
  const upd = () => { const n = Object.values(d.ok).filter(Boolean).length; bar.firstChild.style.width = n / 9 * 100 + '%'; pct.textContent = n + ' / 9'; };
  st.append(h('div.w100', { style: { maxWidth: '620px' } }, bar), pct, sec('b', L('1 big thing', '1 büyük iş'), '20px'), sec('m', L('3 medium things', '3 orta iş'), '17px'), sec('s', L('5 small things', '5 küçük iş'), '15px'));
  upd();
}, () => [[L('A realistic day', 'Gerçekçi bir gün'), L('Nine tasks, sized honestly. If the big one is done, the day was a success.', 'Dürüstçe boyutlandırılmış dokuz iş. Büyük olan bittiyse gün başarılıdır.')]]);

/* ---------- Pomodoro Planner ---------- */
F.tool('estimate', (st) => {
  const s = F.store.get('estimate', { hours: 6, list: [] });
  const save = () => F.store.set('estimate', s);
  const ul = h('ul.list'), sum = h('div.mid', { style: { textAlign: 'center' } }), bar = h('div.prog', h('i'));
  const draw = () => {
    ul.innerHTML = ''; let tot = 0, done = 0;
    s.list.forEach((it, i) => { tot += it.p; done += it.d;
      ul.append(h('li', h('span.t', it.t),
        h('span.row', { style: { gap: '3px' } }, [...Array(it.p)].map((_, k) => h('button', { type: 'button', title: L('Mark pomodoro', 'Pomodoro işaretle'), onclick: () => { it.d = k < it.d ? k : k + 1; save(); draw(); }, style: { width: '16px', height: '16px', borderRadius: '50%', border: '1.5px solid var(--acc)', background: k < it.d ? 'var(--acc)' : 'transparent', cursor: 'pointer', padding: 0 } }))),
        h('button.x', { type: 'button', onclick: () => { it.p = Math.max(1, it.p - 1); it.d = Math.min(it.d, it.p); save(); draw(); } }, '−'), h('button.x', { type: 'button', onclick: () => { it.p = Math.min(12, it.p + 1); save(); draw(); } }, '+'),
        h('button.x', { type: 'button', onclick: () => { s.list.splice(i, 1); save(); draw(); } }, '×'))); });
    const cap = Math.floor(s.hours * 60 / 30);
    sum.textContent = tot + ' / ' + cap + ' 🍅 · ' + (tot > cap ? L('Over capacity by ', 'Kapasite aşımı: ') + (tot - cap) : L('It fits.', 'Sığıyor.'));
    sum.style.color = tot > cap ? 'var(--bad)' : ''; bar.firstChild.style.width = Math.min(100, tot / Math.max(1, cap) * 100) + '%'; bar.firstChild.style.background = tot > cap ? 'var(--bad)' : '';
  };
  const hrs = h('input.inp', { type: 'number', min: 1, max: 16, step: .5, value: s.hours, style: { width: '80px', padding: '6px 10px' } }); hrs.onchange = () => { s.hours = +hrs.value || 6; save(); draw(); };
  st.append(sum, h('div.w100', bar), h('label.chk', { style: { fontSize: '14px' } }, L('Focus hours available today', 'Bugün ayrılabilecek odak saati'), hrs), h('div.w100', addInput(L('Task, then set 🍅 with + / −', 'İş, sonra + / − ile 🍅 ayarla'), v => { s.list.push({ t: v, p: 1, d: 0 }); save(); draw(); })), ul,
    F.btn(L('Clear', 'Temizle'), () => { s.list = []; save(); draw(); }, '.sm.ghost'));
  draw();
}, () => [[L('Estimate, then compare', 'Tahmin et, sonra karşılaştır'), L('One pomodoro is 25 minutes plus a break — about half an hour. Most of us plan twice what fits. Tap the dots as you complete them.', 'Bir pomodoro 25 dakika artı moladır — yaklaşık yarım saat. Çoğumuz sığandan iki katını planlarız. Tamamladıkça noktalara dokun.')]]);
})();
