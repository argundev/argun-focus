(() => {
const { h, L } = F;

/* ---------- Zen Writer ---------- */
F.tool('writer', (st) => {
  const s = F.store.get('writer', { text: '', goal: 500, fade: true, hard: false });
  const save = () => F.store.set('writer', s);
  st.style.justifyContent = 'flex-start'; st.style.padding = '0';
  const ta = h('textarea', { spellcheck: 'false', placeholder: L('Begin anywhere.', 'Herhangi bir yerden başla.'), style: { width: '100%', maxWidth: '720px', height: '100%', border: 0, outline: 0, resize: 'none', background: 'transparent', font: '400 21px/1.75 var(--serif)', padding: '40vh 24px 40vh', color: 'var(--fg)', caretColor: 'var(--acc)' } });
  ta.value = s.text;
  const box = h('div.cv', { style: { width: '100%', overflow: 'hidden', display: 'flex', justifyContent: 'center', position: 'relative' } }, ta);
  const prog = h('div', { style: { position: 'absolute', top: 0, left: 0, height: '2px', background: 'var(--acc)', width: '0', transition: 'width .3s' } });
  const wc = h('span.mono.mut', { style: { fontSize: '12px' } });
  const words = () => (ta.value.match(/\S+/g) || []).length;
  const fadeMask = 'linear-gradient(to bottom,transparent 0%,#000 46%,#000 56%,transparent 100%)';
  const applyFade = () => { ta.style.webkitMaskImage = ta.style.maskImage = s.fade ? fadeMask : 'none'; };
  const center = () => {
    // typewriter scroll: keep the caret line roughly in the middle
    const before = ta.value.slice(0, ta.selectionEnd);
    const mirror = h('div', { style: { position: 'absolute', visibility: 'hidden', whiteSpace: 'pre-wrap', overflowWrap: 'break-word', width: ta.clientWidth + 'px', font: getComputedStyle(ta).font, padding: getComputedStyle(ta).padding, boxSizing: 'border-box' } }, before + '​');
    document.body.append(mirror); const y = mirror.scrollHeight; mirror.remove();
    ta.scrollTop = y - ta.clientHeight / 2 - 40;
  };
  const upd = () => { const n = words(); wc.textContent = n + ' / ' + s.goal + L(' words', ' kelime'); prog.style.width = Math.min(100, n / s.goal * 100) + '%'; if (n >= s.goal && !upd.hit) { upd.hit = true; F.chime('end'); } };
  let tmr;
  ta.oninput = () => { s.text = ta.value; clearTimeout(tmr); tmr = setTimeout(save, 400); upd(); center(); };
  ta.onkeydown = e => { if (s.hard && (e.key === 'Backspace' || e.key === 'Delete' || ((e.metaKey || e.ctrlKey) && /^[xz]$/i.test(e.key)))) { e.preventDefault(); ta.classList.remove('flash'); void ta.offsetWidth; ta.classList.add('flash'); } };
  ta.onclick = ta.onkeyup = e => { if (/Arrow|Page|Home|End/.test(e.key || 'click')) center(); };
  const goal = h('input.inp', { type: 'number', min: 50, step: 50, value: s.goal, style: { width: '96px', padding: '6px 10px' } });
  goal.onchange = () => { s.goal = Math.max(10, +goal.value || 500); upd.hit = false; save(); upd(); };
  const dl = () => { const a = h('a', { href: URL.createObjectURL(new Blob([ta.value], { type: 'text/plain' })), download: 'focus-' + F.today() + '.txt' }); a.click(); };
  const bar = h('div.row', { style: { width: '100%', padding: '14px 18px', borderTop: '1px solid var(--line)', justifyContent: 'space-between' } },
    wc,
    h('div.row', { style: { gap: '14px' } },
      h('label.chk', { style: { fontSize: '13px' } }, h('input', { type: 'checkbox', checked: s.fade, onchange: e => { s.fade = e.target.checked; save(); applyFade(); } }), L('Fade', 'Silikleştir')),
      h('label.chk', { style: { fontSize: '13px' } }, h('input', { type: 'checkbox', checked: s.hard, onchange: e => { s.hard = e.target.checked; save(); } }), L('No delete', 'Silme yok')),
      h('label.chk', { style: { fontSize: '13px' } }, L('Goal', 'Hedef'), goal),
      h('button.btn.sm', { type: 'button', onclick: dl }, '↓ .txt'),
      h('button.btn.sm.ghost', { type: 'button', onclick: () => { if (confirm(L('Clear the page?', 'Sayfa temizlensin mi?'))) { ta.value = ''; s.text = ''; save(); upd(); } } }, L('Clear', 'Temizle'))));
  st.append(prog, box, bar);
  applyFade(); upd(); setTimeout(() => { ta.focus(); ta.selectionStart = ta.selectionEnd = ta.value.length; center(); }, 60);
}, () => [[L('Forward only', 'Sadece ileri'), L('Drafting and editing are different jobs. Turn on “No delete” and let the first draft be bad.', 'Taslak yazmak ve düzenlemek farklı işlerdir. “Silme yok”u aç ve ilk taslağın kötü olmasına izin ver.')],
  [L('Saved locally', 'Yerelde saklanır'), L('Your text autosaves in this browser. Download a .txt to keep it anywhere else.', 'Metnin bu tarayıcıda otomatik kaydedilir. Başka yerde saklamak için .txt indir.')]]);

/* ---------- Speed Reader ---------- */
F.tool('reader', (st) => {
  const sample = L('Focus is not about doing more things. It is about doing one thing with all of your attention, and letting everything else wait. Read this sentence at a speed that feels slightly too fast. Notice how your mind stops wandering when it has no time to.',
    'Odak daha fazla şey yapmakla ilgili değildir. Tek bir şeyi tüm dikkatinle yapmak ve geri kalan her şeyi bekletmekle ilgilidir. Bu cümleyi biraz fazla hızlı gelen bir hızda oku. Zihninin, dolaşacak vakti olmadığında nasıl durduğunu fark et.');
  let wpm = F.store.get('wpm', 350), words = [], i = 0, run = false, to;
  const disp = h('div', { style: { fontFamily: 'var(--serif)', fontSize: 'clamp(40px,8vw,72px)', height: '1.4em', width: '100%', maxWidth: '720px', position: 'relative', borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)', display: 'flex', alignItems: 'center' } });
  const mark = h('span', { style: { position: 'absolute', left: '38%', top: 0, bottom: 0, width: '1px', background: 'var(--line2)' } });
  const w = h('div', { style: { position: 'absolute', left: '38%', whiteSpace: 'pre', lineHeight: 1 } });
  disp.append(mark, w);
  const pos = h('div', { style: { height: '2px', background: 'var(--acc)', width: '0' } });
  const ta = h('textarea.inp', { rows: 5, style: { maxWidth: '720px' } }); ta.value = sample;
  const orp = s => { const n = s.length; return n <= 1 ? 0 : n <= 5 ? 1 : n <= 9 ? 2 : n <= 13 ? 3 : 4; };
  const show = s => {
    const k = orp(s.replace(/[^\p{L}\p{N}]+$/u, ''));
    w.innerHTML = ''; const pre = h('span', s.slice(0, k)), c = h('span', { style: { color: 'var(--acc)' } }, s[k] || ''), post = h('span', s.slice(k + 1));
    w.append(pre, c, post);
    requestAnimationFrame(() => { w.style.transform = `translateX(${-pre.offsetWidth - c.offsetWidth / 2}px)`; });
  };
  const step = () => {
    if (!run) return;
    if (i >= words.length) { run = false; btn.textContent = '▶ ' + L('Again', 'Tekrar'); i = 0; return; }
    const s = words[i++]; show(s); pos.style.width = (i / words.length * 100) + '%';
    let d = 60000 / wpm; if (/[.!?…]$/.test(s)) d *= 2.2; else if (/[,;:—]$/.test(s)) d *= 1.5; if (s.length > 8) d *= 1.2;
    to = setTimeout(step, d);
  };
  const btn = h('button.btn.pri.lg', { type: 'button' }, '▶ ' + L('Read', 'Oku'));
  const toggle = () => { if (!run) { const nw = ta.value.trim().split(/\s+/).filter(Boolean); if (nw.join(' ') !== words.join(' ')) { words = nw; i = 0; } if (!words.length) return; run = true; btn.textContent = '❚❚ ' + L('Pause', 'Duraklat'); step(); } else { run = false; clearTimeout(to); btn.textContent = '▶ ' + L('Resume', 'Devam'); } };
  btn.onclick = toggle;
  const lab = h('span.mono', wpm + ' wpm');
  const r = h('input', { type: 'range', min: 150, max: 900, step: 25, value: wpm, style: { maxWidth: '320px' } });
  r.oninput = () => { wpm = +r.value; lab.textContent = wpm + ' wpm'; F.store.set('wpm', wpm); };
  addEventListener('keydown', e => { if (e.code === 'Space' && e.target === document.body) { e.preventDefault(); toggle(); } if (e.key === 'ArrowLeft' && e.target === document.body) { i = Math.max(0, i - 10); } });
  show(L('Ready', 'Hazır'));
  st.append(disp, h('div.w100', { style: { maxWidth: '720px', background: 'var(--line)' } }, pos), h('div.row.c', btn, h('div.row', r, lab)), ta,
    h('div.note', L('Paste any text above. Space to play/pause, ← to jump back.', 'Yukarıya herhangi bir metin yapıştır. Boşluk: oynat/duraklat, ←: geri sar.')));
}, () => [[L('Why it works', 'Neden işe yarar'), L('Your eyes stop jumping around the page. Each word lands in the same place, aligned on the letter your eye naturally reads first.', 'Gözlerin sayfada zıplamayı bırakır. Her kelime aynı yere düşer, gözünün doğal olarak ilk okuduğu harfe hizalanır.')],
  [L('A tip', 'Bir ipucu'), L('Start around 300 wpm. Add 50 every few minutes. Comprehension first, speed second.', '300 civarında başla. Birkaç dakikada bir 50 ekle. Önce anlama, sonra hız.')]]);
})();
