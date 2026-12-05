import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createServer } from 'vite'

const origin = 'https://anurawg.in'

// Load the real site data (TypeScript + path aliases) through Vite, so every page's
// static HTML gets the same title and description the app sets at runtime.
const vite = await createServer({ appType: 'custom', logLevel: 'error', server: { middlewareMode: true, hmr: false } })
const { PAGE_META, fullTitle, projectMeta, noteMeta } = await vite.ssrLoadModule('/src/constants/pageMeta.ts')
const { PROJECTS } = await vite.ssrLoadModule('/src/data/projects.ts')
const { CASE_STUDIES } = await vite.ssrLoadModule('/src/data/caseStudies/index.ts')
const { RESEARCH_NOTES } = await vite.ssrLoadModule('/src/data/research/index.ts')
await vite.close()

const routes = [
  ...['about', 'projects', 'research', 'resume', 'contact'].map((route) => ({ route, ...PAGE_META[route] })),
  ...PROJECTS.map((p) => ({ route: `projects/${p.slug}`, ...projectMeta(p, CASE_STUDIES[p.slug]) })),
  ...RESEARCH_NOTES.map((n) => ({ route: `research/${n.slug}`, ...noteMeta(n) })),
]

const escapeHtml = (value) => value
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')

const createStaticFallback = (title, description) => `
      <main class="mx-auto max-w-6xl px-6 py-16" data-static-fallback>
        <header>
          <h1>${escapeHtml(title)}</h1>
          <p>${escapeHtml(description)}</p>
          <nav aria-label="Primary navigation">
            <a href="/">Home</a>
            <a href="/about">About</a>
            <a href="/projects">Projects</a>
            <a href="/research">Experiments</a>
            <a href="/resume">Resume</a>
            <a href="/contact">Contact</a>
          </nav>
        </header>
        <section aria-labelledby="portfolio-overview-heading">
          <h2 id="portfolio-overview-heading">AI engineering by Anurag Bheemani</h2>
          <p>Anurag Bheemani is an AI engineer in Hyderabad who builds AI products on LLMs: agents, RAG and local models that run fully offline. His background is production computer vision at Eizen AI. Explore his projects, resume and field notes.</p>
        </section>
      </main>
    `

/** Replace a tag's attribute value; a function replacer so `$` in text is never treated as a pattern. */
const setAttr = (html, pattern, value) => html.replace(pattern, (_, start, end) => `${start}${escapeHtml(value)}${end}`)

const applyMeta = (html, { url, title, description }) => {
  let out = html.replace(/<title>.*?<\/title>/, () => `<title>${escapeHtml(title)}</title>`)
  out = out.replace(/<meta\s+name="description"[\s\S]*?\/\s*>/, () => `<meta name="description" content="${escapeHtml(description)}" />`)
  out = setAttr(out, /(<link rel="canonical" href=").*?("\s*\/?>)/, url)
  out = setAttr(out, /(<meta property="og:url" content=").*?("\s*\/?>)/, url)
  out = setAttr(out, /(<meta property="og:title" content=").*?("\s*\/?>)/, title)
  out = setAttr(out, /(<meta property="og:description" content=").*?("\s*\/?>)/, description)
  out = setAttr(out, /(<meta name="twitter:title" content=").*?("\s*\/?>)/, title)
  out = setAttr(out, /(<meta name="twitter:description" content=").*?("\s*\/?>)/, description)
  return out
}

const template = await readFile('dist/index.html', 'utf8')

// Home: meta only; its hand-written static fallback in index.html stays as is.
await writeFile('dist/index.html', applyMeta(template, { url: `${origin}/`, title: PAGE_META.home.title, description: PAGE_META.home.description }))

for (const { route, title, description } of routes) {
  const resolvedTitle = fullTitle(title)
  const html = applyMeta(template, { url: `${origin}/${route}/`, title: resolvedTitle, description })
    .replace(/(<div id="root">)[\s\S]*?(<\/div>\s*<\/body>)/, (_, open, close) => `${open}${createStaticFallback(resolvedTitle, description)}${close}`)
  const directory = join('dist', route)
  await mkdir(directory, { recursive: true })
  await writeFile(join(directory, 'index.html'), html)
}

// Sitemap built from the same routes, using the final trailing-slash URLs the host serves.
const priority = (route) => (route.includes('/') ? '0.7' : '0.8')
const entries = [
  { loc: `${origin}/`, freq: 'monthly', priority: '1.0' },
  ...routes.map(({ route }) => ({ loc: `${origin}/${route}/`, freq: 'monthly', priority: priority(route) })),
  { loc: `${origin}/orieon-architecture.html`, freq: 'yearly', priority: '0.6' },
]
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map((e) => `  <url>\n    <loc>${e.loc}</loc>\n    <changefreq>${e.freq}</changefreq>\n    <priority>${e.priority}</priority>\n  </url>`).join('\n')}
</urlset>
`
await writeFile('dist/sitemap.xml', sitemap)

console.log(`Generated ${routes.length} SEO route entry files and a sitemap with ${entries.length} URLs.`)
