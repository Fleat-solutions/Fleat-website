// Assemblage du site par Eleventy.
// Les pages restent des fichiers .html à la racine. Les parties communes
// (en-tête, pied de page, <head>) sont dans _includes/ et insérées par
// {% include %}. Les articles sont des fichiers Markdown dans articles/.
// Le site produit est écrit dans _site/, servi par Vercel.

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import markdownIt from 'markdown-it';

// Un article marqué « brouillon: true » n'est publié que sur les
// prévisualisations Vercel et en local (npm start). Jamais en production.
const afficherBrouillons =
  process.env.ELEVENTY_RUN_MODE === 'serve' || process.env.VERCEL_ENV === 'preview' || process.env.BROUILLONS === '1';

const md = markdownIt({ html: true });

// Typographie française dans un fragment HTML : espaces insécables avant
// : ; ? ! » % et après «, entre un nombre et son unité, « 1er » en exposant,
// formes « peut-il » jamais coupées. Seul le texte est touché, pas les balises.
function typo(html) {
  return String(html ?? '')
    .split(/(<[^>]+>)/)
    .map((morceau) => {
      if (morceau.startsWith('<')) return morceau;
      return morceau
        .replace(/ ([:;?!»%])/g, ' $1')
        .replace(/« /g, '« ')
        .replace(/(\d) (h|min|minutes|heures|M€|k€|€|km|m)(?![\wÀ-ÿ])/g, '$1 $2')
        .replace(/(\d h) (\d)/g, '$1 $2')
        .replace(/(\d) (\d{3})(?!\d)/g, '$1 $2')
        .replace(/\b1er\b/g, '1<sup>er</sup>')
        .replace(/([\wÀ-ÿ]+-(?:t-)?(?:il|elle|ils|elles|on))(?![\wÀ-ÿ])/gi, '<span class="nw">$1</span>');
    })
    .join('');
}

function slug(texte) {
  return texte
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

// Dimensions d'une image WebP, lues dans son en-tête.
function tailleWebp(chemin) {
  const b = readFileSync(chemin);
  const type = b.toString('ascii', 12, 16);
  if (type === 'VP8 ') return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
  if (type === 'VP8L') {
    const [b0, b1, b2, b3] = [b[21], b[22], b[23], b[24]];
    return { width: 1 + (((b1 & 0x3f) << 8) | b0), height: 1 + (((b3 & 0xf) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6)) };
  }
  if (type === 'VP8X') return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) };
  throw new Error(`${chemin} : en-tête WebP inconnu`);
}

// Une photo du site (assets/photos/<nom>-<largeur>.webp) avec toutes ses largeurs.
function photo(nom) {
  const largeurs = readdirSync('assets/photos')
    .map((f) => f.match(new RegExp(`^${nom}-(\\d+)\\.webp$`)))
    .filter(Boolean)
    .map((m) => Number(m[1]))
    .sort((a, b) => a - b);
  if (!largeurs.length) throw new Error(`Photo introuvable : assets/photos/${nom}-<largeur>.webp`);
  const principale = [...largeurs].reverse().find((l) => l <= 1600) ?? largeurs[0];
  return {
    src: `/assets/photos/${nom}-${principale}.webp`,
    srcset: largeurs.map((l) => `/assets/photos/${nom}-${l}.webp ${l}w`).join(', '),
    ...tailleWebp(`assets/photos/${nom}-${principale}.webp`),
  };
}

const dateFr = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export default function (eleventyConfig) {
  // Fichiers servis tels quels, sans traitement.
  for (const chemin of [
    'assets',
    'styles.css',
    'theme-noir.css',
    'articles.css',
    'articles.js',
    'site.js',
    'fcc-demo.css',
    'fcc-demo.js',
    'favicon.ico',
    'robots.txt',
  ]) {
    eleventyConfig.addPassthroughCopy(chemin);
  }

  // Dossiers et documents de travail du dépôt : jamais publiés.
  for (const chemin of ['brand/**', 'design-references/**', 'motion/**', 'scraps/**', 'scripts/**', 'README.md', 'CLAUDE.md', 'CREDITS.md']) {
    eleventyConfig.ignores.add(chemin);
  }

  // Une page garde son nom de fichier : about.html donne _site/about.html,
  // servie à l'adresse /about (cleanUrls de Vercel), comme avant Eleventy.
  eleventyConfig.addGlobalData('permalink', () => (data) => `${data.page.filePathStem}.${data.page.outputFileExtension}`);

  // Brouillons : retirés du site (et de la liste) hors prévisualisation.
  eleventyConfig.addPreprocessor('brouillons', 'md,njk,html', (data, contenu) => {
    if (data.brouillon && !afficherBrouillons) return false;
    // Sources d'un article : texte seul, sans lien (le lecteur reste sur le site).
    if ((data.sources ?? []).some((source) => /\]\(|https?:\/\//.test(source))) {
      throw new Error(`${data.page.inputPath} : une source contient un lien. Les sources s'écrivent sans lien.`);
    }
    // Un article publié ne doit garder aucun texte à remplacer.
    if (!data.brouillon && data.page.inputPath.includes('/articles/')) {
      const auteur = JSON.stringify(data.auteurs?.[data.auteur] ?? '');
      if (/\[Votre|\[Une phrase/.test(contenu + auteur)) {
        throw new Error(`${data.page.inputPath} : texte « [Votre …] » à remplacer avant publication (article ou auteur).`);
      }
    }
  });

  // Les articles, du plus récent au plus ancien.
  eleventyConfig.addCollection('articles', (api) =>
    api.getFilteredByGlob('./articles/*.md').sort((a, b) => b.date - a.date),
  );

  eleventyConfig.addFilter('typo', typo);
  eleventyConfig.addFilter('md', (texte) => md.renderInline(String(texte ?? '')));
  eleventyConfig.addFilter('dateFr', (d) => dateFr.format(d));
  eleventyConfig.addFilter('dateIso', (d) => d.toISOString().slice(0, 10));
  eleventyConfig.addFilter('photo', photo);
  // Image de partage d'un article (LinkedIn) : assets/partage/<nom>.jpg, 1200 × 630,
  // en JPEG (tous les réseaux le lisent). Sans ce fichier, l'image FLEAT par défaut.
  eleventyConfig.addFilter('imagePartage', (nom) =>
    existsSync(`assets/partage/${nom}.jpg`) ? { src: `/assets/partage/${nom}.jpg`, width: 1200, height: 630 } : null,
  );
  eleventyConfig.addFilter('jsonld', (objet) => JSON.stringify(objet).replace(/</g, '\\u003c'));
  eleventyConfig.addFilter('sansHtml', (url) => String(url).replace(/(index)?\.html$/, '').replace(/(.)\/$/, '$1'));
  eleventyConfig.addFilter('premierePhrase', (texte) => String(texte).match(/^.*?[.!?](?=\s|$)/)?.[0] ?? texte);

  // Titres h2 d'un article : ancre ajoutée, puis sommaire tiré des mêmes titres.
  eleventyConfig.addFilter('ancres', (html) => {
    const vus = new Set();
    return String(html).replace(/<h2>([\s\S]*?)<\/h2>/g, (_, texte) => {
      let id = slug(texte);
      while (vus.has(id)) id += '-2';
      vus.add(id);
      return `<h2 id="${id}">${texte}</h2>`;
    });
  });
  eleventyConfig.addFilter('sommaire', (html) =>
    [...String(html).matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)].map((m) => ({ id: m[1], titre: m[2] })),
  );

  // Durée de lecture, à 230 mots par minute.
  eleventyConfig.addFilter('lecture', (html, faq = []) => {
    const texte = String(html).replace(/<[^>]+>/g, ' ') + faq.map((q) => `${q.question} ${q.reponse}`).join(' ');
    return Math.max(1, Math.round(texte.split(/\s+/).filter(Boolean).length / 230));
  });

  // « À lire aussi » : trois liens, d'abord d'autres articles (même catégorie
  // en premier), puis les pages secteur (celle de l'article en premier).
  eleventyConfig.addFilter('aLireAussi', (articles, url, categorie, secteur, secteurs) => {
    const autres = articles
      .filter((a) => a.url !== url)
      .sort((a, b) => (b.data.categorie === categorie) - (a.data.categorie === categorie) || b.date - a.date)
      .map((a) => ({ url: a.url.replace(/\.html$/, ''), image: a.data.image, libelle: a.data.categorie, titre: a.data.titre }));
    const pages = [...secteurs]
      .sort((a, b) => (b.url === secteur) - (a.url === secteur))
      .map((s) => ({ url: s.url, image: s.image, libelle: 'Secteur', titre: s.titre }));
    return [...autres, ...pages].slice(0, 3);
  });
}

export const config = {
  dir: { input: '.', includes: '_includes', data: '_data', output: '_site' },
  templateFormats: ['html', 'md', 'njk'],
  htmlTemplateEngine: 'njk',
  markdownTemplateEngine: false,
};
