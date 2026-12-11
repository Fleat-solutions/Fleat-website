# FLEAT · Supervision drone connectée

Site vitrine de **FLEAT** : rondes de surveillance automatisées par drone, connectées aux systèmes de sécurité existants.

## Lancer le site en local

Prérequis : Node.js 20 ou plus.

```bash
npm install
```

```bash
npm start
```

Puis ouvrir **http://localhost:8000**. La page se recharge à chaque modification.

## Pages et parties communes

Le site est assemblé par [Eleventy](https://www.11ty.dev) : chaque page reste un fichier `.html` à la racine, mais les parties communes à plusieurs pages sont écrites une seule fois, dans `_includes/`, et insérées par `{% include %}`.

| Fichier | Contenu | Utilisé par |
|---|---|---|
| `_includes/head.njk` | Balises du `<head>` : titre, description, partage, polices, icônes, `styles.css` | toutes les pages |
| `_includes/en-tete.njk` | Lien d'évitement, menu principal, menu mobile | toutes les pages |
| `_includes/pied.njk` | Pied de page, bandeau cookies, scripts communs | toutes les pages |
| `_includes/bandeau-etude.njk` | Appel final « Étudier mon site » | pages secteur |
| `_includes/article.njk` | Modèle d'un article : en-tête, sommaire, sources, auteur, « À lire aussi » | articles |

Chaque page commence par un en-tête qui renseigne ces parties :

```yaml
---
titre: "Recyclage et déchetteries : surveillance par drone · FLEAT"
description: "Centres de tri, déchetteries, ferrailleurs : …"
url: "/surveillance-drone-recyclage"
menu: "secteurs"
---
```

- `menu` : l'entrée du menu à mettre en évidence.
- `robots: "noindex, follow"` : page à ne pas indexer.
- `partage_titre`, `partage_description` : texte de partage s'il diffère du titre.
- `styles` : feuilles propres à la page, chargées avant `styles.css`.

Changer le menu ou le pied de page se fait dans `_includes/`, jamais dans une page. `npm run build` écrit le site dans `_site/` (non versionné), c'est ce dossier que Vercel publie.

## Écrire un article

Un article est un fichier Markdown dans `articles/`. Son nom donne son adresse : `articles/mon-sujet.md` est publié à `/articles/mon-sujet`. La page `/articles`, le menu, le pied de page et le sitemap se remplissent seuls.

```yaml
---
titre: "Titre affiché sur la page"
titre_seo: "Titre de l'onglet et de Google · FLEAT"
description: "Résumé de 150 caractères environ, pour Google et le partage."
chapo: "Deux ou trois phrases sous le titre."
date: 2027-01-15
categorie: "Énergie"
secteur: "/surveillance-drone-energie"
image: "eolienne-brouillard"
image_alt: "Ce que montre la photo."
auteur: "fondateur"
brouillon: true
faq:
  - question: "…"
    reponse: "…"
sources:
  - "Éditeur, « Titre du document », mois année."
---

## Première partie

Texte en Markdown.
```

- `image` : nom d'une photo de `assets/photos/`, sans la largeur. Chaque largeur (`<nom>-640.webp`, `<nom>-1024.webp`…) est utilisée.
- `secteur` : page secteur proposée en fin d'article.
- `auteur` : clé de `_data/auteurs.json` (nom, fonction, phrase de présentation, initiales).
- `faq` et `sources` : facultatifs. Les questions alimentent aussi le balisage FAQ pour Google.
- `sources` : texte seul, sans lien (le lecteur reste sur le site). Donner de quoi retrouver le document : titre, numéro d'article ou de fiche ARIA. Le build refuse une source qui contient un lien.
- Image de partage (LinkedIn) : `assets/partage/<nom-du-fichier>.jpg`, en 1200×630. Sans elle, l'image de partage du site est utilisée.
- Chaque `##` devient une entrée du sommaire. La durée de lecture est calculée.

### Brouillon et publication

- `brouillon: true` : l'article apparaît sur les previews Vercel (branches `dev`, `staging` et les PR) et en local (`npm start`), avec un bandeau « Brouillon ». En production, il n'existe pas : ni page, ni menu, ni sitemap.
- Publier : retirer la ligne `brouillon`, mettre la date du jour dans `date`, puis passer par `staging` et `main` comme le reste du site.
- Le build refuse de publier un article ou un auteur qui contient encore un texte à remplacer (`[Votre …]`).
- Tant qu'aucun article n'est publié, l'entrée « Articles » n'apparaît ni dans le menu ni dans le pied de page.
- Voir les brouillons dans un build local : `BROUILLONS=1 npm run build`.

## Structure du projet

```
Fleat-website/
├── index.html              # Accueil
├── solution.html           # Fonctionnement de la solution
├── cas-usage.html          # Cas d'usage
├── secteurs.html           # Secteurs d'activité
├── integrations.html       # Compatibilité avec les systèmes de sécurité
├── faq.html                # Questions fréquentes
├── about.html              # À propos
├── contact.html            # Formulaire « Étudier mon site »
├── rappel.html             # Demande de rappel
├── mentions-legales.html
├── confidentialite.html
├── 404.html
├── articles/               # Articles en Markdown et page /articles (index.njk)
├── _includes/               # Parties communes (en-tête, pied, <head>, bandeau) et modèle d'article
├── _data/                   # Auteurs des articles, pages secteur proposées en fin d'article
├── eleventy.config.js      # Assemblage : fichiers copiés tels quels, dossiers ignorés
├── package.json            # Eleventy et commandes npm (start, build)
├── styles.css              # Feuille de styles commune
├── articles.css, articles.js # Styles et interactions des articles (sommaire, copie du lien)
├── site.js                 # Interactions (menu, formulaires, cookies, apparitions)
├── assets/                 # Images optimisées servies par le site
├── brand/                  # Originaux haute définition (logos, photos), non publiés
├── robots.txt, sitemap.njk # SEO (le sitemap liste aussi les articles publiés)
├── CLAUDE.md               # Règles de rédaction du site
├── CREDITS.md              # Crédits des photos Unsplash
├── design-references/      # DESIGN.md de référence (Tesla, Vercel, Stripe, Apple, SpaceX)
├── scraps/                 # Explorations de design, hors site
├── scripts/                # Contrôles CI (rédaction, liens)
├── vercel.json             # Commande de build, dossier publié (_site) et en-têtes HTTP Vercel
└── .github/workflows/      # CI GitHub Actions
```

## Branches et déploiement

| Branche | Rôle | Déploiement Vercel |
|---|---|---|
| `dev` | Développement, branche par défaut | Preview |
| `staging` | Préproduction, recette | Preview (domaine de préprod) |
| `main` | Production | Production (fleat-solutions.com) |

- Les changements passent par PR : `dev` vers `staging`, puis `staging` vers `main`. La CI refuse tout autre sens.
- Vercel lance `npm run build` et publie `_site/`. Seuls les fichiers listés dans `eleventy.config.js` et les pages sont publiés.
- La CI (`.github/workflows/ci.yml`) vérifie les règles de rédaction, assemble le site, puis contrôle les liens internes et le HTML du site produit.
- Hors du domaine de production, Vercel envoie `X-Robots-Tag: noindex` : la préprod n'est pas indexée.
- `.vercelignore` exclut de l'envoi à Vercel les fichiers de travail (`scraps/`, `design-references/`, docs).

Lancer les contrôles en local :

```bash
npm run build && node scripts/check-redaction.mjs && node scripts/check-links.mjs _site && npx html-validate "_site/**/*.html"
```

## Design

- **Couleurs** : bleu nuit `#0a1a3d`, encre `#0f1b33`, accent bleu `#2f62ea`.
- **Typographie** : Archivo (titres), Hanken Grotesk (texte), IBM Plex Mono (libellés).
- **Photos** : Unsplash, chargées depuis leur CDN (voir `CREDITS.md`).

## Technologies

- HTML, CSS et JavaScript sans framework. [Eleventy](https://www.11ty.dev) 3 assemble les pages au déploiement : le site publié reste du HTML statique, sans JavaScript ajouté.
- [Motion](https://motion.dev) 14.0.0 chargé par CDN pour les animations.

## Règles de rédaction

Voir `CLAUDE.md` : pas de tiret cadratin ni demi-cadratin, phrases courtes, ton factuel, pas d'emoji.

## Licence

© 2026 FLEAT. Tous droits réservés.

Contact : contact@fleat-solutions.com
