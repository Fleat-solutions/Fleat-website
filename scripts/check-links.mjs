// Vérifie les liens internes des pages HTML : fichier cible présent et ancre (#id) existante.
// Les pages sont servies sans extension (cleanUrls) : /solution correspond à solution.html, / à index.html.
// Contrôle le site produit par Eleventy : node scripts/check-links.mjs _site
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname, normalize, resolve } from 'node:path';

const root = resolve(process.argv[2] ?? '_site');
if (!existsSync(root)) {
  console.error(`Dossier ${root} absent : lancer d'abord npm run build.`);
  process.exit(1);
}
const pages = readdirSync(root, { recursive: true })
  .filter((f) => f.endsWith('.html') && !f.startsWith('assets'));
const ids = new Map();

function idsOf(file) {
  if (!ids.has(file)) {
    const html = readFileSync(join(root, file), 'utf8');
    ids.set(file, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  }
  return ids.get(file);
}

const errors = [];
for (const page of pages) {
  const html = readFileSync(join(root, page), 'utf8');
  for (const [, attr, raw] of html.matchAll(/\s(href|src)="([^"]*)"/g)) {
    if (!raw || /^(https?:|mailto:|tel:|data:|javascript:|\/\/)/.test(raw)) continue;
    const [path, hash] = raw.split('#');
    if (/\.html$/.test(path.split('?')[0])) {
      errors.push(`${page} : ${attr}="${raw}" doit pointer vers l'URL sans .html`);
      continue;
    }
    let target = path ? normalize(join(path.startsWith('/') ? '' : dirname(page), path.split('?')[0])).replace(/^\//, '') : page;
    if (target === '' || target === '.') target = 'index.html';
    else if (!/\.[a-z0-9]+$/i.test(target) && existsSync(join(root, target + '.html'))) target += '.html';
    if (!existsSync(join(root, decodeURIComponent(target)))) {
      errors.push(`${page} : ${attr}="${raw}" pointe vers un fichier absent`);
    } else if (hash && target.endsWith('.html') && !idsOf(target).has(hash)) {
      errors.push(`${page} : ${attr}="${raw}" pointe vers une ancre absente`);
    }
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} lien(s) interne(s) cassé(s).`);
  process.exit(1);
}
console.log(`${pages.length} pages vérifiées, aucun lien interne cassé.`);
