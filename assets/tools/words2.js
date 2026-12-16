(() => {
const { h, L } = F;
const wc = s => (s.match(/\S+/g) || []).length;
const dl = (name, text) => { const a = h('a', { href: URL.createObjectURL(new Blob([text], { type: 'text/plain' })), download: name }); a.click(); };
const serifTA = (rows = 10) => h('textarea.inp', { rows, style: { maxWidth: '720px', font: '400 19px/1.7 var(--serif)', resize: 'vertical' } });

/* ---------- Journal Prompts ---------- */
F.tool('prompts', (st) => {
  const P = F.lang === 'tr' ? ['Şu an zihnimde en çok yer kaplayan şey ne?', 'Bugün neyi bırakabilirim?', 'Hangi işi, bittiğinde en çok rahatlayacağım için erteliyorum?', 'Bir yıl sonra bugüne bakınca neyin önemli olduğunu düşüneceğim?', 'Dikkatim en son ne zaman tamamen bir şeydeydi?', 'Bu hafta neye hayır dedim? Neye demeliydim?', 'Hangi alışkanlık bana zaman çalıyor?', 'Tamamen özgür bir günüm olsa ne yapardım?', 'Şu an hissettiğim şeyi tek kelimeyle anlatırsam?', 'Kendime hangi konuda fazla sert davranıyorum?', 'Bugün kime teşekkür etmeliyim?', 'Mükemmel olmak zorunda olmasaydı neye başlardım?', 'Yorgun muyum, yoksa sıkılmış mı?', 'Beni en son ne heyecanlandırdı?', 'Neyi çok düşünüyorum ama az yapıyorum?', 'Bugünü iyi bir gün yapacak en küçük şey ne?', 'Hangi konuşmayı ertelemeyi bırakmalıyım?', 'Benim için “yeterli” neye benziyor?', 'Dün beni ne yordu?', 'Bir arkadaşıma bu durumda ne tavsiye ederdim?', 'Şu an ellerim, omuzlarım, çenem nasıl?', 'Bu ay öğrendiğim en önemli şey ne?', 'Neyin kontrolü bende, neyin değil?', 'Hangi sekme, uygulama ya da kişi dikkatimi en çok dağıtıyor?']
    : ['What’s taking up the most space in my head right now?', 'What can I let go of today?', 'Which task am I avoiding that would bring the most relief once done?', 'A year from now, what will I think mattered about today?', 'When was my attention last completely absorbed in something?', 'What did I say no to this week? What should I have?', 'Which habit is quietly stealing my time?', 'If I had a completely free day, what would I do?', 'If I describe how I feel in one word, what is it?', 'Where am I being too hard on myself?', 'Who should I thank today?', 'What would I start if it didn’t have to be perfect?', 'Am I tired, or am I bored?', 'What last made me genuinely excited?', 'What do I think about a lot but act on little?', 'What is the smallest thing that would make today good?', 'Which conversation should I stop postponing?', 'What does “enough” look like for me?', 'What drained me yesterday?', 'What would I advise a friend to do in this situation?', 'How are my hands, shoulders and jaw right now?', 'What is the most important thing I learned this month?', 'What is in my control here, and what isn’t?', 'Which tab, app or person distracts me most?'];
  let i = F.store.get('promptI', Math.random() * P.length | 0);
  const q = h('div.mid', { style: { textAlign: 'center', maxWidth: '720px', minHeight: '2.2em' } });
  const ta = serifTA(8), cnt = h('span.mono.mut', { style: { fontSize: '12px' } });
  const all = F.store.get('prompts', []);
  const show = () => { q.textContent = P[i % P.length]; q.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 400 }); F.store.set('promptI', i); };
  ta.oninput = () => cnt.textContent = wc(ta.value) + L(' words', ' kelime');
  st.append(h('div.lbl', L('Prompt', 'Soru')), q, ta, cnt, h('div.row.c',
    F.btn('↻ ' + L('Another', 'Başka'), () => { i = (i + 1 + Math.random() * (P.length - 1) | 0) % P.length; show(); }, '.ghost'),
    F.btn(L('Save entry', 'Kaydet'), () => { if (!ta.value.trim()) return; all.push({ d: F.today(), q: P[i % P.length], a: ta.value }); F.store.set('prompts', all.slice(-200)); ta.value = ''; cnt.textContent = ''; F.chime('soft'); }, '.pri'),
    F.btn('↓ .txt', () => dl('journal.txt', all.map(e => e.d + '\n' + e.q + '\n\n' + e.a).join('\n\n———\n\n')), '.ghost')),
    h('div.note'));
  st.lastChild.textContent = all.length ? L(all.length + ' entries saved in this browser.', 'Bu tarayıcıda ' + all.length + ' kayıt var.') : '';
  show();
}, () => [[L('No right answers', 'Doğru cevap yok'), L('Write for five minutes without editing. The second paragraph is usually where the truth is.', 'Beş dakika düzeltmeden yaz. Gerçek genellikle ikinci paragraftadır.')]]);

/* ---------- Three Good Things ---------- */
F.tool('gratitude', (st) => {
  const all = F.store.get('good', {}), k = F.today(); const d = all[k] = all[k] || ['', '', ''];
  const save = () => F.store.set('good', all);
  const rows = h('div.col', { style: { width: '100%', maxWidth: '620px', gap: '12px' } });
  d.forEach((t, i) => { const inp = h('input.inp', { value: t, placeholder: [L('Something that went well…', 'İyi giden bir şey…'), L('A small kindness…', 'Küçük bir iyilik…'), L('Something you did…', 'Senin yaptığın bir şey…')][i], style: { fontFamily: 'var(--serif)', fontSize: '20px' } }); inp.oninput = () => { d[i] = inp.value; save(); }; rows.append(h('div.row', { style: { flexWrap: 'nowrap' } }, h('span', { style: { fontSize: '22px', color: 'var(--acc)' } }, '✦'), inp)); });
  const past = h('div.w100', { style: { maxWidth: '620px' } });
  const keys = Object.keys(all).filter(x => x !== k && all[x].some(Boolean)).sort().reverse().slice(0, 7);
  if (keys.length) past.append(h('div.lbl', { style: { margin: '10px 0 8px' } }, L('Earlier', 'Önceki günler')), h('ul.list', keys.map(x => h('li', h('span.mono.mut', { style: { fontSize: '12px' } }, x.slice(5)), h('span.t', all[x].filter(Boolean).join(' · '))))));
  const streak = (() => { let n = 0; for (let i = 0; i < 400; i++) { const kk = F.today(new Date(Date.now() - i * 864e5)); if (all[kk] && all[kk].some(Boolean)) n++; else if (i) break; } return n; })();
  st.append(h('div.mid', { style: { textAlign: 'center' } }, L('Three good things today', 'Bugün üç güzel şey')), rows, streak > 1 ? h('div.note', '🔥 ' + streak + L(' days in a row', ' gün üst üste')) : null, past);
}, () => [[L('Small, specific', 'Küçük ve somut'), L('“The coffee was perfect at 10am” beats “my family”. Specific moments train you to notice more of them.', '“Saat 10’daki kahve mükemmeldi”, “ailem”den iyidir. Somut anlar, onları daha çok fark etmeyi öğretir.')]]);

/* ---------- Morning Pages ---------- */
F.tool('morning-pages', (st) => {
  const all = F.store.get('pages', {}), k = F.today();
  const ta = serifTA(14); ta.value = all[k] || ''; ta.placeholder = L('Write anything. Keep the pen moving until you hit 750.', 'Herhangi bir şey yaz. 750’ye ulaşana kadar kalemi durdurma.');
  const bar = h('div.prog', h('i')), cnt = h('div.lbl');
  let t0 = 0;
  const upd = () => { const n = wc(ta.value); bar.firstChild.style.width = Math.min(100, n / 750 * 100) + '%'; cnt.textContent = n + ' / 750' + (t0 ? ' · ' + F.fmt((Date.now() - t0) / 1000) : ''); if (n >= 750 && !upd.hit) { upd.hit = 1; F.chime('end'); F.logFocus((Date.now() - (t0 || Date.now())) / 60000); } };
  let tm; ta.oninput = () => { if (!t0) t0 = Date.now(); clearTimeout(tm); tm = setTimeout(() => { all[k] = ta.value; F.store.set('pages', all); }, 400); upd(); };
  const days = Object.keys(all).filter(x => wc(all[x]) >= 750).length;
  st.append(h('div.w100', { style: { maxWidth: '720px' } }, bar), cnt, ta, h('div.row.c', F.btn('↓ .txt', () => dl('morning-pages-' + k + '.txt', ta.value), '.ghost.sm')), h('div.note', days ? L('Full pages so far: ', 'Şimdiye kadarki tam sayfa: ') + days : L('Saved privately in this browser, one page per day.', 'Bu tarayıcıda gizlice saklanır, her güne bir sayfa.')));
  upd();
}, () => [[L('Not writing, draining', 'Yazmak değil, boşaltmak'), L('Morning pages aren’t meant to be read. They clear the mental static so the rest of the day can be quieter.', 'Sabah sayfaları okunmak için değildir. Zihinsel paraziti temizler ki günün geri kalanı daha sessiz olsun.')]]);

/* ---------- Word Sprint ---------- */
F.tool('word-sprint', (st) => {
  let mins = 10, t, start = 0;
  const big = h('div.big', { style: { fontSize: 'clamp(48px,11vw,96px)' } }, '0'), tm = h('div.lbl', F.fmt(600));
  const ta = serifTA(10); ta.disabled = true; ta.placeholder = L('Press start, then type as fast as you can. Don’t fix anything.', 'Başla’ya bas, sonra olabildiğince hızlı yaz. Hiçbir şeyi düzeltme.');
  const best = h('div.note');
  const showBest = () => { const b = F.store.get('best:sprint' + mins, 0); best.textContent = b ? L('Best ' + mins + '-min sprint: ', 'En iyi ' + mins + ' dk sprint: ') + b + L(' words', ' kelime') : ''; };
  const btn = F.btn(L('Start sprint', 'Sprinti başlat'), () => {
    F.ac(); ta.disabled = false; ta.value = ''; ta.focus(); start = wc(ta.value); btn.classList.add('hide');
    t = F.timer({ total: mins * 60, onTick: s => tm.textContent = F.fmt(s), onEnd: () => { ta.disabled = true; const n = wc(ta.value); F.chime('end'); F.logFocus(mins); const b = F.store.get('best:sprint' + mins, 0); if (n > b) { F.store.set('best:sprint' + mins, n); tm.textContent = L('New best!', 'Yeni rekor!'); } else tm.textContent = L('Time!', 'Süre!'); showBest(); btn.classList.remove('hide'); btn.textContent = L('Again', 'Tekrar'); } });
    t.start();
  }, '.pri.lg');
  ta.oninput = () => { const n = wc(ta.value); big.textContent = n; };
  st.append(F.seg([[5, '5m'], [10, '10m'], [15, '15m'], [25, '25m']], mins, v => { mins = +v; tm.textContent = F.fmt(mins * 60); showBest(); }), big, tm, ta, h('div.row.c', btn, F.btn('↓ .txt', () => dl('sprint.txt', ta.value), '.ghost')), best);
  showBest();
}, () => [[L('Quantity first', 'Önce nicelik'), L('Speed switches off your inner editor. You can make it good later — you can’t edit a blank page.', 'Hız içindeki editörü kapatır. Sonra iyileştirebilirsin — boş bir sayfayı düzenleyemezsin.')]]);

/* ---------- Keep Going ---------- */
F.tool('keep-going', (st) => {
  let goal = 5, last = 0, t0 = 0, raf, lost = false, done = false;
  const ta = h('textarea', { spellcheck: 'false', placeholder: L('Start typing. Don’t stop.', 'Yazmaya başla. Durma.'), style: { width: '100%', maxWidth: '720px', minHeight: '320px', border: 0, outline: 0, background: 'transparent', resize: 'none', font: '400 21px/1.7 var(--serif)', color: 'var(--fg)', caretColor: 'var(--acc)' } });
  const bar = h('div.prog', h('i', { style: { width: '0' } })), lab = h('div.lbl', L('Session: ', 'Oturum: ') + goal + L(' min', ' dk')), warn = h('div', { style: { height: '3px', width: '100%', maxWidth: '720px', background: 'var(--bad)', transform: 'scaleX(0)', transformOrigin: 'left' } });
  const loop = () => {
    if (!t0 || done) return;
    const idle = (Date.now() - last) / 1000, prog = (Date.now() - t0) / (goal * 60000);
    bar.firstChild.style.width = Math.min(100, prog * 100) + '%';
    const f = Math.max(0, Math.min(1, (idle - 2) / 3)); ta.style.opacity = 1 - f * .9; warn.style.transform = `scaleX(${f})`;
    if (idle > 5 && !lost) { lost = true; ta.value = ''; ta.style.opacity = 1; warn.style.transform = 'scaleX(0)'; F.chime('bad'); lab.textContent = L('Gone. Start again — faster this time.', 'Gitti. Yeniden başla — bu sefer daha hızlı.'); t0 = 0; return; }
    if (prog >= 1) { done = true; ta.style.opacity = 1; warn.style.transform = 'scaleX(0)'; F.chime('end'); F.logFocus(goal); lab.textContent = L('You made it. Your words are safe.', 'Başardın. Kelimelerin güvende.'); dlB.classList.remove('hide'); return; }
    raf = requestAnimationFrame(loop);
  };
  ta.oninput = () => { last = Date.now(); if (!t0 && !done) { t0 = Date.now(); lost = false; lab.textContent = L('Keep going…', 'Devam et…'); F.ac(); loop(); } };
  const dlB = F.btn('↓ .txt', () => dl('keep-going.txt', ta.value), '.hide');
  st.append(F.seg([[3, '3m'], [5, '5m'], [10, '10m'], [20, '20m']], goal, v => { if (!t0) { goal = +v; done = false; lab.textContent = L('Session: ', 'Oturum: ') + goal + L(' min', ' dk'); } }), lab, h('div.w100', { style: { maxWidth: '720px' } }, bar), warn, ta, dlB);
}, () => [[L('Productive pressure', 'Verimli baskı'), L('Pause for five seconds and everything is erased. It sounds cruel; it’s surprisingly freeing.', 'Beş saniye durursan her şey silinir. Acımasız gelir; şaşırtıcı biçimde özgürleştiricidir.')]]);

/* ---------- Rubber Duck ---------- */
F.tool('rubber-duck', (st) => {
  const Q = F.lang === 'tr' ? ['Tamam. Baştan anlat: ne yapmaya çalışıyorsun?', 'Ne olmasını bekliyordun?', 'Peki aslında ne oluyor?', 'Bu en son ne zaman çalışıyordu? O zamandan beri ne değişti?', 'Bunu kanıtlayabilir misin, yoksa varsayım mı?', 'En basit olası açıklama ne olurdu?', 'Sorunu yarıya bölebilir misin?', 'Birine e-postayla soracak olsan ne yazardın?', 'Hangi kısmı anlatmaktan kaçınıyorsun?', 'Bir sonraki küçük deney ne olabilir?', 'Vak. 🦆 Devam et, dinliyorum.']
    : ['Okay. Start from the top: what are you trying to do?', 'What did you expect to happen?', 'And what actually happens?', 'When did it last work? What changed since then?', 'Can you prove that, or is it an assumption?', 'What would the simplest possible explanation be?', 'Can you cut the problem in half?', 'If you had to email someone about this, what would you write?', 'Which part are you avoiding explaining?', 'What’s the next small experiment?', 'Quack. 🦆 Go on, I’m listening.'];
  let i = 0;
  const log = h('div.col', { style: { width: '100%', maxWidth: '640px', gap: '10px', maxHeight: '420px', overflowY: 'auto' } });
  const bubble = (t, me) => { const b = h('div', { style: { alignSelf: me ? 'flex-end' : 'flex-start', maxWidth: '85%', padding: '10px 14px', borderRadius: me ? '16px 16px 4px 16px' : '16px 16px 16px 4px', background: me ? 'var(--acc)' : 'var(--bg2)', color: me ? 'var(--acc-ink)' : 'var(--fg)', border: me ? '' : '1px solid var(--line)', fontSize: '15px', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' } }, t); log.append(b); log.scrollTop = log.scrollHeight; };
  const duck = h('div', { style: { fontSize: '72px', lineHeight: 1, cursor: 'pointer', userSelect: 'none' } }, '🦆');
  duck.onclick = () => { F.ac(); F.tone(520, .12, .1, 'square'); duck.animate([{ transform: 'rotate(-8deg)' }, { transform: 'rotate(8deg)' }, { transform: 'none' }], { duration: 300 }); };
  const inp = h('textarea.inp', { rows: 2, placeholder: L('Type your answer… (Enter to send)', 'Cevabını yaz… (Göndermek için Enter)'), style: { maxWidth: '640px' } });
  const send = () => { const v = inp.value.trim(); if (!v) return; bubble(v, true); inp.value = ''; setTimeout(() => { duck.click(); bubble(Q[Math.min(++i, Q.length - 1)]); }, 600); };
  inp.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } };
  st.append(duck, log, h('div.w100', { style: { maxWidth: '640px' } }, inp), h('div.row.c', F.btn(L('Send', 'Gönder'), send, '.pri'), F.btn(L('Start over', 'Baştan başla'), () => { log.innerHTML = ''; i = 0; bubble(Q[0]); }, '.ghost')));
  bubble(Q[0]);
}, () => [[L('Explaining is debugging', 'Anlatmak hata ayıklamaktır'), L('Programmers have long explained bugs to a rubber duck. Halfway through the explanation, the answer shows up. Nothing is sent anywhere.', 'Programcılar uzun zamandır hataları plastik bir ördeğe anlatır. Anlatımın yarısında cevap ortaya çıkar. Hiçbir şey bir yere gönderilmez.')]]);

/* ---------- Typing Focus ---------- */
F.tool('typing', (st) => {
  const S = F.lang === 'tr' ? ['Dikkat, neye baktığına karar vermektir.', 'Bir seferde tek bir şey yapmak bir süper güçtür.', 'Yavaş olan pürüzsüzdür, pürüzsüz olan hızlıdır.', 'Bugün yapılacak tek iş, şu anki iştir.', 'Sessizlik de bir cevaptır.', 'Odak, hayır demeyi öğrenmektir.', 'Başlamak için mükemmel anı bekleme.', 'Küçük adımlar uzun yollar yürür.', 'Zihin bir bahçedir; neyi sularsan o büyür.', 'Her bildirim bir soru sorar: şimdi mi?']
    : ['Attention is deciding what to look at.', 'Doing one thing at a time is a superpower.', 'Slow is smooth and smooth is fast.', 'The only task today is the one in front of you.', 'Silence is also an answer.', 'Focus is learning to say no.', 'Do not wait for the perfect moment to begin.', 'Small steps walk long roads.', 'The mind is a garden; what you water grows.', 'Every notification asks the same question: now?'];
  let tgt = '', t0 = 0, errs = 0, n = 0, words = 0, tot = 0;
  const line = h('div', { style: { font: '400 clamp(22px,4.4vw,34px)/1.5 var(--serif)', maxWidth: '760px', textAlign: 'center', minHeight: '3em', letterSpacing: '.01em' } });
  const inp = h('input.inp', { autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', style: { maxWidth: '620px', textAlign: 'center', fontSize: '18px' } });
  const stats = h('div.stats');
  const next = () => { tgt = F.pick(S.filter(s => s !== tgt)); inp.value = ''; t0 = 0; paint(); };
  const paint = () => { const v = inp.value; line.innerHTML = ''; [...tgt].forEach((ch, i) => line.append(h('span', { style: { color: i < v.length ? (v[i] === ch ? 'var(--fg)' : 'var(--bad)') : 'var(--dim)', borderBottom: i === v.length ? '2px solid var(--acc)' : '', textDecoration: i < v.length && v[i] !== ch ? 'underline' : '' } }, ch))); };
  inp.oninput = () => {
    if (!t0) t0 = performance.now(); const v = inp.value; if (v.length && v[v.length - 1] !== tgt[v.length - 1]) { errs++; F.chime('tick'); }
    paint();
    if (v === tgt) { const mins = (performance.now() - t0) / 60000; words += tgt.length / 5; tot += mins; n++; F.statRow(stats, [[Math.round(words / tot) + '', 'wpm'], [Math.max(0, Math.round(100 - errs / (words * 5) * 100)) + '%', L('accuracy', 'doğruluk')], [n, L('lines', 'satır')]]); F.chime('soft'); setTimeout(next, 300); }
  };
  st.append(line, inp, stats, h('div.note', L('Type the line above. Mistakes turn red; fix them to continue.', 'Yukarıdaki satırı yaz. Hatalar kırmızı olur; devam etmek için düzelt.')));
  next(); setTimeout(() => inp.focus(), 60);
}, () => [[L('Type to settle', 'Yerleşmek için yaz'), L('A few minutes of careful typing is a surprisingly good warm-up before writing or coding.', 'Birkaç dakika dikkatli yazmak, yazı ya da kod öncesinde şaşırtıcı derecede iyi bir ısınmadır.')]]);

/* ---------- Anchor Reading ---------- */
F.tool('anchor-read', (st) => {
  let ratio = .45, size = 19;
  const ta = h('textarea.inp', { rows: 5, placeholder: L('Paste any text here…', 'Herhangi bir metni buraya yapıştır…'), style: { maxWidth: '720px' } });
  ta.value = F.store.get('anchorText', L('Reading on screens is hard because our eyes keep losing their place. Giving each word a strong starting point lets the eye jump from anchor to anchor, while the brain fills in the rest. Try it with a long article and see if it feels lighter.', 'Ekranda okumak zordur çünkü gözlerimiz sürekli yerini kaybeder. Her kelimeye güçlü bir başlangıç noktası vermek, gözün çapadan çapaya atlamasını sağlar; beyin gerisini tamamlar. Uzun bir makaleyle dene ve daha hafif gelip gelmediğine bak.'));
  const out = h('div', { style: { maxWidth: '720px', width: '100%', lineHeight: 1.75, textAlign: 'left', overflowWrap: 'anywhere' } });
  const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const render = () => { out.style.fontSize = size + 'px'; out.innerHTML = ta.value.split(/\n{2,}/).map(p => '<p>' + esc(p).replace(/[\p{L}\p{N}]+/gu, w => { const k = Math.max(1, Math.ceil(w.length * ratio)); return '<b style="font-weight:700">' + w.slice(0, k) + '</b><span style="color:var(--mut)">' + w.slice(k) + '</span>'; }) + '</p>').join(''); F.store.set('anchorText', ta.value); };
  ta.oninput = render;
  const r = h('input', { type: 'range', min: .2, max: .7, step: .05, value: ratio, style: { maxWidth: '200px' } }); r.oninput = () => { ratio = +r.value; render(); };
  const sz = h('input', { type: 'range', min: 15, max: 28, step: 1, value: size, style: { maxWidth: '200px' } }); sz.oninput = () => { size = +sz.value; render(); };
  st.style.justifyContent = 'flex-start';
  st.append(ta, h('div.row.c', h('label.f', L('Anchor', 'Çapa'), r), h('label.f', L('Size', 'Boyut'), sz)), out);
  render();
}, () => [[L('Does it help?', 'İşe yarıyor mu?'), L('For some people a lot, for others not at all. Try it on something long and decide for yourself.', 'Bazıları için çok, bazıları için hiç. Uzun bir şeyde dene ve kendin karar ver.')]]);

/* ---------- Small Sayings ---------- */
F.tool('sayings', (st) => {
  const S = F.lang === 'tr' ? ['Dikkatin neredeyse, hayatın oradadır.', 'Meşgul olmak, verimli olmak değildir.', 'Bir sekme kapat. Bir nefes al.', 'Acele eden zihin hiçbir yere varamaz.', 'Bugün tek şey yeter.', 'Bildirimler bekleyebilir. Sen bekleyemezsin.', 'Derinlik, sığlığa hayır demektir.', 'Başlamak, bitirmenin yarısıdır.', 'Odak bir kas gibidir; dinlendikçe güçlenir.', 'Her şeye evet, hiçbir şeye evettir.', 'Sessiz bir saat, gürültülü bir günü kurtarır.', 'Önce önemli olan. Sonra acil olan.', 'Telefonun ters dursun, sen düz.', 'Mükemmel, bitmişin düşmanıdır.', 'Yavaşla. Daha çok göreceksin.', 'Zihin dolduğunda kâğıda boşalt.', 'Bir işi bitirmek, on işi başlatmaktan iyidir.', 'Sıkılmak, dikkatin geri dönüş yoludur.', 'Az ama derin.', 'Şimdi, buradayım.']
    : ['Where your attention goes, your life goes.', 'Busy is not the same as productive.', 'Close one tab. Take one breath.', 'A hurried mind arrives nowhere.', 'One thing is enough for today.', 'Notifications can wait. You can’t.', 'Depth is saying no to the shallow.', 'Starting is half of finishing.', 'Focus is a muscle; it grows when it rests.', 'Yes to everything is yes to nothing.', 'One quiet hour can rescue a noisy day.', 'Important first. Urgent second.', 'Phone face down, chin up.', 'Perfect is the enemy of done.', 'Slow down. You’ll see more.', 'When the mind is full, empty it onto paper.', 'Finishing one thing beats starting ten.', 'Boredom is attention finding its way home.', 'Less, but deeper.', 'Now. Here.'];
  let i = Math.random() * S.length | 0;
  const q = h('div', { style: { font: '300 clamp(34px,7vw,72px)/1.1 var(--serif)', letterSpacing: '-.025em', textAlign: 'center', maxWidth: '880px', minHeight: '2.3em', display: 'grid', placeItems: 'center', cursor: 'pointer' } });
  const show = () => { q.textContent = S[i]; q.animate([{ opacity: 0, filter: 'blur(6px)' }, { opacity: 1, filter: 'blur(0)' }], { duration: 700, easing: 'ease-out' }); };
  const next = () => { i = (i + 1 + Math.random() * (S.length - 1) | 0) % S.length; show(); };
  q.onclick = next;
  let auto = null;
  st.append(h('div', { style: { color: 'var(--acc)', fontSize: '28px' } }, '“'), q, h('div.row.c', F.btn(L('Another', 'Başka'), next, '.pri'),
    h('label.chk', h('input', { type: 'checkbox', onchange: e => { clearInterval(auto); if (e.target.checked) auto = setInterval(next, 12000); } }), L('Slideshow', 'Slayt gösterisi'))));
  show();
}, () => [[L('Written for this site', 'Bu site için yazıldı'), L('Put it in focus mode with the slideshow on a spare screen — a quiet poster that changes every few seconds.', 'Boştaki bir ekranda slayt gösterisiyle odak moduna al — birkaç saniyede bir değişen sessiz bir poster.')]]);
})();
