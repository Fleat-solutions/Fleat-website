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
├── _includes/               # Parties communes (en-tête, pied, <head>, bandeau)
├── eleventy.config.js      # Assemblage : fichiers copiés tels quels, dossiers ignorés
├── package.json            # Eleventy et commandes npm (start, build)
├── styles.css              # Feuille de styles commune
├── site.js                 # Interactions (menu, formulaires, cookies, apparitions)
├── assets/                 # Images optimisées servies par le site
├── brand/                  # Originaux haute définition (logos, photos), non publiés
├── robots.txt, sitemap.xml # SEO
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
