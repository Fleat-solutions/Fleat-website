// Assemblage du site par Eleventy.
// Les pages restent des fichiers .html à la racine. Les parties communes
// (en-tête, pied de page, <head>) sont dans _includes/ et insérées par
// {% include %}. Le site produit est écrit dans _site/, servi par Vercel.

export default function (eleventyConfig) {
  // Fichiers servis tels quels, sans traitement.
  for (const chemin of [
    'assets',
    'styles.css',
    'theme-noir.css',
    'site.js',
    'fcc-demo.css',
    'fcc-demo.js',
    'favicon.ico',
    'robots.txt',
    'sitemap.xml',
  ]) {
    eleventyConfig.addPassthroughCopy(chemin);
  }

  // Dossiers de travail du dépôt : jamais publiés.
  for (const dossier of ['brand/**', 'design-references/**', 'motion/**', 'scraps/**', 'scripts/**']) {
    eleventyConfig.ignores.add(dossier);
  }

  // Une page garde son nom de fichier : about.html donne _site/about.html,
  // servie à l'adresse /about (cleanUrls de Vercel), comme avant Eleventy.
  eleventyConfig.addGlobalData('permalink', () => (data) => `${data.page.filePathStem}.${data.page.outputFileExtension}`);
}

export const config = {
  dir: { input: '.', includes: '_includes', output: '_site' },
  templateFormats: ['html'],
  htmlTemplateEngine: 'njk',
};
