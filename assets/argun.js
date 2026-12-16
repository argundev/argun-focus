/* Argun — the argun.dev mascot. Geometry from the official Argun.astro (Brain/09-Malzeme/argun), not redrawn.
   F.argun(mood) -> SVG string. Moods: selam, mutlu, dusunuyor, saskin, sakin. Eyes follow the pointer. */
(() => {
const ink = '#121212', cream = '#FBEDE0', orange = '#FF4A1C';
F.argun = (mood = 'selam', o = {}) => {
  const armUpR = 'M86 6 C112 -4 122 -30 118 -54', armDownR = 'M86 10 C108 18 112 34 104 46';
  const rightArm = mood === 'selam' || mood === 'saskin' ? armUpR : armDownR;
  const leftArm = mood === 'saskin' ? 'M-86 6 C-112 -4 -122 -30 -118 -54' : 'M-86 10 C-108 18 -112 34 -104 46';
  const p = mood === 'dusunuyor' ? { x: -8, y: -32, r: 17 } : mood === 'saskin' ? { x: 0, y: -22, r: 12 } : { x: 3, y: -20, r: 19 };
  const eye = mood === 'mutlu'
    ? `<path d="M-18 -18 Q0 -40 18 -18" fill="none" stroke="${ink}" stroke-width="9" stroke-linecap="round"/>`
    : `<g class="eye"><g class="pupil"><circle cx="${p.x}" cy="${p.y}" r="${p.r}" fill="${ink}"/><circle cx="${p.x + 7}" cy="${p.y - 8}" r="6" fill="${cream}"/></g></g>`;
  const mouth = mood === 'saskin' ? `<ellipse cx="0" cy="34" rx="9" ry="11" fill="${cream}"/>`
    : mood === 'dusunuyor' ? `<path d="M-14 28 L14 24" fill="none" stroke="${cream}" stroke-width="6" stroke-linecap="round"/>`
    : mood === 'sakin' ? `<path d="M-14 26 L14 26" fill="none" stroke="${cream}" stroke-width="6" stroke-linecap="round"/>`
    : `<path d="M-22 16 Q0 32 22 16" fill="none" stroke="${cream}" stroke-width="6" stroke-linecap="round"/>`;
  const wave = mood === 'selam' && !o.still;
  return `<svg class="argun mood-${mood}${o.float ? ' float' : ''}" viewBox="-135 -165 270 285" role="img" aria-label="Argun">
<ellipse class="shadow" cx="0" cy="98" rx="92" ry="11"/>
<g class="body">
<path d="M-9 -92 C-15 -110 -11 -124 1 -130 C-3 -116 7 -106 7 -92 Z" fill="${ink}"/><circle class="tip" cx="3" cy="-133" r="12" fill="${orange}"/>
<path d="${leftArm}" fill="none" stroke="${ink}" stroke-width="16" stroke-linecap="round"/>
<path class="arm-r${wave ? ' wave' : ''}" d="${rightArm}" fill="none" stroke="${ink}" stroke-width="16" stroke-linecap="round"/>
<path class="bd" d="M-75 90 C-100 90 -105 60 -93 20 C-81 -30 -55 -90 0 -95 C55 -90 81 -30 93 20 C105 60 100 90 75 90 C55 90 51 72 35 72 C19 72 17 90 0 90 C-17 90 -19 72 -35 72 C-51 72 -55 90 -75 90 Z" fill="${ink}"/>
<path d="M-97 42 L97 42" stroke="${cream}" stroke-width="5"/>
<circle cx="-97" cy="42" r="10" fill="${orange}"/><circle cx="97" cy="42" r="10" fill="${orange}"/>
<circle cx="0" cy="-22" r="40" fill="${cream}"/>${eye}${mouth}
${mood === 'sakin' ? '' : `<ellipse cx="-56" cy="10" rx="11" ry="6" fill="${orange}"/><ellipse cx="56" cy="10" rx="11" ry="6" fill="${orange}"/>`}
</g>${mood === 'dusunuyor' ? `<g class="think" fill="${ink}"><circle cx="70" cy="-110" r="6"/><circle cx="90" cy="-126" r="9"/><circle cx="114" cy="-146" r="12"/></g>` : ''}
</svg>`;
};

/* pupils follow the pointer (or glance around on touch) */
let lx = innerWidth / 2, ly = innerHeight / 3, raf = 0;
const look = () => {
  raf = 0;
  document.querySelectorAll('.argun .pupil').forEach(pp => {
    const r = pp.ownerSVGElement.getBoundingClientRect(); if (!r.width) return;
    const cx = r.left + r.width * (135 / 270), cy = r.top + r.height * (143 / 285);
    const dx = lx - cx, dy = ly - cy, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260) * 9;
    pp.style.transform = `translate(${(dx / d * k).toFixed(1)}px,${(dy / d * k).toFixed(1)}px)`;
  });
};
const queue = () => { if (!raf) raf = requestAnimationFrame(look); };
addEventListener('pointermove', e => { lx = e.clientX; ly = e.clientY; queue(); }, { passive: true });
addEventListener('scroll', queue, { passive: true });
if (matchMedia('(hover:none)').matches) setInterval(() => { lx = Math.random() * innerWidth; ly = Math.random() * innerHeight; queue(); }, 2600);
F.argunLook = queue;

/* speech bubble with a gentle typewriter */
F.say = (el, text) => {
  clearInterval(el._t); el.textContent = '';
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { el.textContent = text; return; }
  let i = 0; el._t = setInterval(() => { el.textContent = text.slice(0, ++i); if (i >= text.length) clearInterval(el._t); }, 22);
};
})();
