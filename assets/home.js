F.home = () => {
  const { h, L } = F, tr = F.lang === 'tr', T = p => p[tr ? 1 : 0];
  const count = window.CATALOG.length;
  const byCat = {}; window.CATALOG.forEach(c => { (byCat[c[1]] = byCat[c[1]] || c[4]); });

  /* ── Argun's world ── */
  const tx = h('span.tx'), sug = h('div.sug');
  const bub = h('div.bub', h('span.who', 'Argun'), tx, sug);
  const me = h('div.me', { role: 'button', tabindex: 0, 'aria-label': L('Argun, tap to chat', 'Argun, sohbet için dokun') });
  const draw = mood => { me.innerHTML = F.argun(mood, { float: true }); F.argunLook(); };
  draw('selam');
  const idle = [
    ['Hi, I’m Argun. Let’s get one thing done today.', 'Selam, ben Argun. Bugün bir şeyi bitirelim.'],
    [`I’ve got ${count} little tools. Pick one, I’ll keep you company.`, `${count} küçük aracım var. Birini seç, sana eşlik ederim.`],
    ['Not sure where to start? Tell me how you feel.', 'Nereden başlayacağını bilmiyor musun? Nasıl hissettiğini söyle.'],
    ['Psst. Press / to search everything.', 'Psst. Her şeyi aramak için / tuşuna bas.'],
    ['Everything stays in your browser. I don’t peek.', 'Her şey tarayıcında kalır. Ben gizlice bakmam.']
  ];
  let ii = 0, idleT = 0, quiet = false;
  const say = (line, mood, links) => {
    draw(mood); F.say(tx, T(line)); sug.innerHTML = '';
    (links || []).map(F.entry).filter(Boolean).forEach(e => sug.append(h('a', { href: '/' + e.slug + '/' }, e.name + ' →')));
  };
  const nextIdle = () => { if (quiet) return; say(idle[ii % idle.length], ii % 3 === 2 ? 'dusunuyor' : ii % 2 ? 'mutlu' : 'selam'); ii++; };
  nextIdle(); idleT = setInterval(nextIdle, 7000);
  const poke = () => { quiet = true; clearInterval(idleT); say(F.pick(idle), F.pick(['mutlu', 'saskin', 'selam'])); me.classList.remove('hop'); void me.offsetWidth; me.classList.add('hop'); };
  me.onclick = poke; me.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); poke(); } };

  const world = h('div.world', bub, me);
  const spots = [[4, 36, -4], [80, 33, 5], [3, 60, 3], [81, 57, -5], [5, 82, 4], [79, 80, -3], [4, 7, 2]];
  Object.entries(window.CATS).forEach(([k, v], i) => {
    const [x, y, r] = spots[i] || [50, 50, 0];
    const b = h('button.blk' + (i === 0 ? '.or' : i === 3 ? '.ink' : '') + (i > 3 ? '.mhide' : ''), {
      type: 'button', style: `left:${x}%;top:calc(${y}% + var(--dy,0px));animation-delay:${-i * .7}s;--rt:${r}deg;transform:rotate(${r}deg)`,
      html: '<svg viewBox="0 0 24 24">' + byCat[k] + '</svg>', onclick: () => { segs.set(k); cat = k; apply(); document.getElementById('all').scrollIntoView({ behavior: 'smooth' }); }
    });
    b.append(h('span', T(v)));
    world.append(b);
  });

  /* how are you feeling? */
  const feels = [
    ['scattered', ['Scattered', 'Dağınık'], ['Too many tabs in your head? Let’s dump them out and pick one.', 'Kafanda çok mu sekme açık? Hepsini dök, sonra birini seçelim.'], 'dusunuyor', ['brain-dump', 'one-thing', 'pomodoro']],
    ['anxious', ['Anxious', 'Gergin'], ['Okay. Let’s slow down first. Breathe with me for a minute.', 'Tamam. Önce yavaşlayalım. Bir dakika benimle nefes al.'], 'sakin', ['sigh', 'breathe', 'grounding']],
    ['tired', ['Tired', 'Yorgun'], ['Low battery? Water, a stretch, then one short session.', 'Pil mi bitti? Su, biraz esneme, sonra kısa bir oturum.'], 'sakin', ['water', 'stretch', 'two-minute']],
    ['stuck', ['Stuck', 'Takıldım'], ['Stuck is normal. Let’s make the next step tiny.', 'Takılmak normal. Bir sonraki adımı minicik yapalım.'], 'dusunuyor', ['breakdown', 'rubber-duck', 'one-minute']],
    ['restless', ['Restless', 'Kıpır kıpır'], ['Lots of energy? Burn a little, then aim it at one thing.', 'Enerjin mi taşıyor? Biraz at, sonra tek bir şeye yönelt.'], 'saskin', ['bubble-wrap', 'reaction', 'deep-work']],
    ['ready', ['Ready', 'Hazırım'], ['Love that. Phone away, ninety minutes, let’s go.', 'Buna bayıldım. Telefon uzağa, doksan dakika, hadi.'], 'mutlu', ['deep-work', 'noise', 'grow']]
  ];
  const chips = h('div.row');
  feels.forEach(([k, lab, line, mood, links]) => chips.append(h('button.chip', { type: 'button', onclick: ev => {
    quiet = true; clearInterval(idleT); [...chips.children].forEach(c => c.classList.toggle('on', c === ev.currentTarget));
    say(line, mood, links); if (matchMedia('(max-width:900px)').matches) world.scrollIntoView({ behavior: 'smooth', block: 'center' });
  } }, T(lab))));

  const hero = h('section.hero2',
    h('div',
      h('span.kick', h('b', String(count)), L('focus tools · free · no sign-ups', 'odak aracı · ücretsiz · üyeliksiz')),
      h('h1', L('Let’s focus,', 'Hadi birlikte'), h('br'), h('em', L('together.', 'odaklanalım.'))),
      h('p.lead', L('I’m Argun. Timers, breathing, planning and attention games — pick a tool and I’ll keep you company while you get to the work.',
        'Ben Argun. Sayaçlar, nefes, planlama ve dikkat oyunları. Bir araç seç, sen işine dönerken ben sana eşlik edeyim.')),
      h('div.row',
        h('a.btn.pri.lg', { href: '/deep-work/' }, L('Start a deep session', 'Derin oturum başlat')),
        h('a.btn.ghost.lg', { href: '#all' }, L('Browse all', 'Tümüne göz at'))),
      h('div.feel', h('span.lbl', L('How are you feeling?', 'Nasıl hissediyorsun?')), chips)),
    world);

  /* ── catalog ── */
  let cat = 'all', q = '';
  const grid = h('div.grid'), empty = h('div.empty.hide', L('Nothing here. Which is, honestly, very focused.', 'Burada hiçbir şey yok. Bu da aslında çok odaklı.'));
  const cards = window.CATALOG.map((c, i) => {
    const t = tr ? c[3] : c[2];
    const a = h('a.card', { href: '/' + c[0] + '/', 'data-c': c[1] },
      h('div.n', h('span', String(i + 1).padStart(2, '0')), h('span', window.CATS[c[1]][tr ? 1 : 0])),
      h('div.g', { html: '<svg viewBox="0 0 24 24">' + c[4] + '</svg>' }),
      h('h3', t[0]), h('p', t[1]));
    a._d = { cat: c[1], s: (t[0] + ' ' + t[1] + ' ' + c[2][0] + ' ' + c[0]).toLocaleLowerCase(tr ? 'tr' : 'en') };
    grid.append(a); return a;
  });
  const apply = () => {
    let n = 0;
    cards.forEach(a => { const ok = (cat === 'all' || a._d.cat === cat) && (!q || a._d.s.includes(q)); a.classList.toggle('hide', !ok); n += ok; });
    empty.classList.toggle('hide', n > 0);
  };
  const segs = F.seg([['all', L('All', 'Tümü')], ...Object.entries(window.CATS).map(([k, v]) => [k, v[tr ? 1 : 0]])], 'all', v => { cat = v; apply(); });
  const si = h('input.inp', { type: 'search', placeholder: L('Search tools', 'Araç ara'), 'aria-label': L('Search', 'Ara') });
  si.oninput = () => { q = si.value.trim().toLocaleLowerCase(tr ? 'tr' : 'en'); apply(); };
  addEventListener('keydown', e => { if (e.key === '/' && document.activeElement !== si && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); si.focus(); } });
  const search = h('div.search', { html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>' });
  search.append(si, h('span.kbd', '/'));

  const pop = (window.POPULAR || []).map(F.entry).filter(Boolean);
  const feat = h('div.feat', pop.map(e => h('a', { href: '/' + e.slug + '/' }, h('div.g', { html: '<svg viewBox="0 0 24 24">' + e.glyph + '</svg>' }), h('div', h('span', window.CATS[e.cat][tr ? 1 : 0]), h('b', e.name)))));

  const promise = h('section.promise',
    [['sakin', L('No accounts', 'Hesap yok'), L('Open a tool and start. There is nothing to sign up for, ever.', 'Bir araç aç ve başla. Üye olunacak hiçbir şey yok, asla.')],
     ['dusunuyor', L('Nothing leaves', 'Hiçbir şey dışarı çıkmaz'), L('Your tasks, notes and stats stay in your browser. I never see them.', 'Görevlerin, notların ve istatistiklerin tarayıcında kalır. Ben asla görmem.')],
     ['mutlu', L('Quiet by design', 'Tasarımı gereği sessiz'), L('No feeds, no badges, no pings. The opposite of everything else on your screen.', 'Akış yok, rozet yok, bildirim yok. Ekranındaki diğer her şeyin tersi.')]]
      .map(([m, t, p]) => h('div', h('div.mini', { html: F.argun(m, { still: true }) }), h('h4', t), h('p', p))));

  document.body.append(h('main.wrap',
    hero,
    h('div.sect-h', h('span.mini', { html: F.argun('mutlu') }), L('Argun’s picks', 'Argun’un seçtikleri')), feat,
    h('div.bar#all', h('h2', L('All tools', 'Tüm araçlar')), segs, search),
    grid, empty, promise));
  F.argunLook();
};
