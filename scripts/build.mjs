#!/usr/bin/env node
// Site derlemesi: src/ → dist/
//  - HTML'de <!-- @head -->, <!-- @header -->, <!-- @footer --> yerine src/partials/* konur
//  - İki dil: src/en/ altındaki sayfalar İngilizce (header.en.html, footer.en.html); diğerleri Türkçe
//  - {{EMAIL}}, {{DOMAIN}}, {{YEAR}}, {{BETA_MAILTO}} site.config.json'dan doldurulur
//  - {{ALT_URL}} / {{ALT_LABEL}}: dil düğmesi (sayfanın diğer dildeki karşılığı; yoksa iki dilli sayfanın #en / #tr bölümü)
//  - {{HREFLANG}}: karşılığı olan sayfalarda <link rel="alternate" hreflang> etiketleri
//  - Tailwind CSS derlenir (CDN yok)
//  - Doğrulama: doldurulmamış yer tutucu ya da kırık site içi bağlantı varsa derleme başarısız olur
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const src = path.join(root, 'src')
const dist = path.join(root, 'dist')
const cfg = JSON.parse(readFileSync(path.join(root, 'site.config.json'), 'utf8'))
// Beta başvuru linki: konu + doldurulacak şablon (mailto'da satır sonu CRLF)
const mailto = (m) => `mailto:${cfg.email}?subject=${encodeURIComponent(m.subject)}&body=${encodeURIComponent(m.body.join('\r\n'))}`
const baseVars = { EMAIL: cfg.email, DOMAIN: cfg.domain, YEAR: String(new Date().getFullYear()) }
const langVars = {
  tr: { BETA_MAILTO: mailto(cfg.betaMail), ALT_LABEL: 'EN' },
  en: { BETA_MAILTO: mailto(cfg.betaMailEn), ALT_LABEL: 'TR' },
}

rmSync(dist, { recursive: true, force: true })
mkdirSync(dist, { recursive: true })

const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = path.join(dir, f)
  return statSync(p).isDirectory() ? walk(p) : [p]
})
const partial = (name) => readFileSync(path.join(src, 'partials', `${name}.html`), 'utf8').replace(/\s+$/, '')
const parts = {
  tr: { head: partial('head'), header: partial('header'), footer: partial('footer') },
  en: { head: partial('head'), header: partial('header.en'), footer: partial('footer.en') },
}
// dist/ yolu → site adresi ("ilk11/index.html" → "/ilk11/")
const urlOf = (rel) => '/' + rel.split(path.sep).join('/').replace(/index\.html$/, '')
// Sayfanın diğer dildeki karşılığı (src içinde göreli yol) ya da null
function counterpart(rel) {
  const isEn = rel.split(path.sep)[0] === 'en'
  const other = isEn ? rel.split(path.sep).slice(1).join(path.sep) : path.join('en', rel)
  return existsSync(path.join(src, other)) ? other : null
}

const htmlOut = []
for (const file of walk(src)) {
  const rel = path.relative(src, file)
  if (rel.startsWith('partials') || rel === path.join('assets', 'input.css')) continue
  const out = path.join(dist, rel)
  mkdirSync(path.dirname(out), { recursive: true })
  if (!file.endsWith('.html')) { cpSync(file, out); continue }
  const lang = rel.split(path.sep)[0] === 'en' ? 'en' : 'tr'
  const alt = counterpart(rel)
  const here = urlOf(rel)
  const vars = {
    ...baseVars, ...langVars[lang],
    // Karşılığı yoksa (iki dilli yasal sayfalar, 404) aynı sayfanın diğer dil bölümüne gider
    ALT_URL: alt ? urlOf(alt) : lang === 'tr' ? '/en/' : '/',
    HREFLANG: alt
      ? [[lang, here], [lang === 'tr' ? 'en' : 'tr', urlOf(alt)]].map(([l, u]) => `<link rel="alternate" hreflang="${l}" href="https://${cfg.domain}${u}">`).join('\n    ')
      : '',
  }
  if (!alt && /id="en"/.test(readFileSync(file, 'utf8'))) vars.ALT_URL = here + (lang === 'tr' ? '#en' : '#tr')
  let html = readFileSync(file, 'utf8').replace(/<!-- @(head|header|footer) -->/g, (_, n) => parts[lang][n])
  html = html.replace(/\{\{(\w+)\}\}/g, (m, k) => vars[k] ?? m)
  writeFileSync(out, html)
  htmlOut.push(out)
}

execFileSync('npx', ['tailwindcss', '-c', 'tailwind.config.js', '-i', 'src/assets/input.css', '-o', 'dist/assets/site.css', '--minify'],
  { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' })

// Doğrulama
const errors = []
for (const f of htmlOut) {
  const html = readFileSync(f, 'utf8')
  const rel = path.relative(dist, f)
  for (const m of html.matchAll(/\{\{\w+\}\}|<!-- @\w+ -->/g)) errors.push(`${rel}: doldurulmamış yer tutucu ${m[0]}`)
  for (const m of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
    const target = path.join(dist, m[1])
    const ok = existsSync(target) && (statSync(target).isFile() || existsSync(path.join(target, 'index.html')))
    if (!ok) errors.push(`${rel}: kırık bağlantı ${m[1]}`)
  }
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1) }
console.log(`✓ ${htmlOut.length} sayfa derlendi → dist/`)
