// Generates one static page per tool + sitemap. Run: node build.mjs
import fs from 'node:fs';
const window = {};
new Function('window', fs.readFileSync('assets/catalog.js', 'utf8'))(window);
const V = Date.now().toString(36);
const SITE = 'https://focus.argun.dev';
const head = (title, desc, path) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<script src="/assets/dil.js?v=${V}" data-key="lang"></script>
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${SITE}${path}">
<link rel="alternate" hreflang="en" href="${SITE}${path}">
<link rel="alternate" hreflang="tr" href="${SITE}${path}?lang=tr">
<link rel="alternate" hreflang="x-default" href="${SITE}${path}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:type" content="website">
<meta name="theme-color" content="#F5EADC">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/svg+xml" href="/assets/icon.svg?v=${V}">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png?v=${V}">
<link rel="apple-touch-icon" href="/apple-touch-icon.png?v=${V}">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/fonts/fraunces-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/base.css?v=${V}">
<script>try{document.documentElement.dataset.theme=localStorage.getItem('theme')==='dark'?'dark':'light';document.documentElement.lang=localStorage.getItem('lang')==='tr'?'tr':'en'}catch(e){document.documentElement.dataset.theme='light'}</script>
`;
const scripts = (...s) => s.map(x => `<script defer src="/assets/${x}?v=${V}"></script>`).join('\n');

for (const [slug, cat, en] of window.CATALOG) {
  fs.mkdirSync(slug, { recursive: true });
  fs.writeFileSync(`${slug}/index.html`, head(`${en[0]} · Argun Focus`, en[1].replace(/"/g, '&quot;'), `/${slug}/`) +
    scripts('catalog.js', 'core.js', 'argun.js', 'lines.js', ...fs.readdirSync('assets/tools').filter(f => f.replace(/\d*\.js$/, '') === cat).sort().map(f => 'tools/' + f)) + `\n</head>\n<body data-page="tool" data-tool="${slug}"></body>\n</html>\n`);
}
fs.writeFileSync('index.html', head('Argun Focus — focus together with Argun', `${window.CATALOG.length} free focus tools: focus timers, deep work, grow-a-tree, focus noise, breathing, kanban, habit tracker and attention games. No sign-ups, everything runs in your browser.`, '/') +
  scripts('catalog.js', 'core.js', 'argun.js', 'home.js') + `\n</head>\n<body data-page="home"></body>\n</html>\n`);
fs.writeFileSync('404.html', head('Lost focus · Argun Focus', 'Page not found.', '/404') + scripts('catalog.js', 'core.js', 'argun.js') +
  `\n</head>\n<body data-page="404"><main class="wrap" style="text-align:center;padding:120px 20px"><div class="big">404</div><p class="mid" style="margin:10px 0 28px"><em data-l="en">This page drifted away.</em><em data-l="tr">Bu sayfa dağılıp gitti.</em></p><a class="btn pri lg" href="/"><span data-l="en">← Back to focus</span><span data-l="tr">← Odağa dön</span></a></main></body>\n</html>\n`);
const urls = ['/', ...window.CATALOG.map(c => `/${c[0]}/`), '/legal/privacy/', '/legal/terms/'];
fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
// legal pages share the same head
for (const p of ['privacy', 'terms']) {
  const f = `legal/${p}/index.html`, body = fs.readFileSync(`legal/${p}/body.html`, 'utf8');
  const t = p === 'privacy' ? ['Privacy Policy · Argun Focus', 'Privacy Policy of Argun Focus (focus.argun.dev). No accounts, no analytics; your tasks and notes stay in your browser.'] : ['Terms of Service · Argun Focus', 'Terms of Service of Argun Focus (focus.argun.dev).'];
  fs.writeFileSync(f, head(t[0], t[1], `/legal/${p}/`) + scripts('catalog.js', 'core.js', 'argun.js') + `\n</head>\n<body data-page="legal">\n<main class="wrap">\n${body}\n</main>\n</body>\n</html>\n`);
}
console.log('built', window.CATALOG.length, 'tools');
