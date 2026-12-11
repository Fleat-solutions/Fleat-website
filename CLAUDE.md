# Règles de rédaction · site FLEAT

- **Jamais de tiret cadratin (—) ni de tiret demi-cadratin (–)** dans les textes, titres, commentaires ou métadonnées. Utiliser à la place : deux-points, virgule, point, parenthèses ou point médian (·).
- Phrases courtes et scannables : une idée par phrase, pas de paragraphes de plus de 2 lignes dans les sections de cas d'usage.
- Ton : opérationnel et factuel, orienté besoin de terrain plutôt que technologie. Pas de superlatifs, pas d'emoji.

# Structure · parties communes

- Le site est assemblé par Eleventy (`npm start` en local, `npm run build` pour `_site/`). Voir le README.
- En-tête, pied de page, début du `<head>` et bandeau d'appel des pages secteur sont dans `_includes/`. **Jamais recopiés dans une page** : on modifie l'include, toutes les pages suivent.
- Une page renseigne son titre, sa description, son adresse et son entrée de menu dans son en-tête YAML, pas dans le HTML.
- Les liens et chemins des includes sont absolus (`/assets/...`, `/styles.css`) : ils doivent marcher depuis une page placée dans un sous-dossier.
- Un fichier servi tel quel (image, CSS, JS) à la racine se déclare dans `eleventy.config.js`, sinon il n'est pas publié.
- Un article est un fichier Markdown de `articles/`, mis en page par `_includes/article.njk`. Les règles de rédaction s'y appliquent aussi. `brouillon: true` le garde hors de la production ; la marche à suivre est dans le README (« Écrire un article »).
