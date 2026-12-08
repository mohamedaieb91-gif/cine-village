# 🎬 Ciné Village

Site web du cinéma **Ciné Village** : il présente les films en tendance, permet de rechercher un film en temps réel et affiche la fiche détaillée de chaque film. Les données viennent de l'API [OMDb (The Open Movie Database)](https://www.omdbapi.com/).

> **Dépôt GitHub :** https://github.com/mohamedaieb91-gif/cine-village
> **Auteur(s) :** AIEB Mohamed Amine

---

## Fonctionnalités

| Page          | Contenu                                                                                                                                                                                                  |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.html`  | Films en tendance (6 par lot) avec affiche, titre, année, **petit résumé** et lien « En savoir plus ». Bouton **« Charger plus de films »**.                                                              |
| `search.html` | Barre de recherche, **résultats en temps réel** pendant la saisie (sans aucun rechargement de page), bouton **« Charger plus de résultats »**. La recherche est conservée dans l'URL (`?q=`).                  |
| `movie.html`  | Titre, affiche, **synopsis complet**, genres (traduits en français), réalisateur, acteurs, **notes** (IMDb, Rotten Tomatoes, Metacritic), date de sortie en salles et **date de sortie DVD au format jj/mm/aaaa**. |

## Installation et lancement

Prérequis : [Node.js](https://nodejs.org/) 18 ou plus.

```bash
# 1. Installer les dépendances
npm install

# 2. Créer le fichier .env avec votre clé OMDb
cp .env.example .env
#    puis remplacer « votre_cle_api » par la clé reçue par email

# 3. Lancer le serveur de développement (http://localhost:5173)
npm start
```

| Commande          | Rôle                                                     |
| ----------------- | -------------------------------------------------------- |
| `npm start`       | Serveur de développement Vite (rechargement à chaud)     |
| `npm run build`   | Génère la version de production dans `dist/`            |
| `npm run preview` | Sert la version de production (`dist/`) en local         |
| `npm test`        | Lance les tests unitaires (Vitest)                       |

> Les pages doivent être ouvertes via un serveur HTTP (`npm start` ou `npm run preview`), pas en double-cliquant sur le fichier.

## Architecture

Le projet utilise le bundler **[Vite](https://vite.dev/)** en mode multi-pages : chaque page a son propre point d'entrée JavaScript (et donc son propre bundle), le code partagé est placé dans des modules communs.

```
cine-village/
├── index.html · search.html · movie.html   # Les 3 pages
├── vite.config.js                          # Configuration multi-pages
├── public/favicon.svg
├── src/
│   ├── api/omdb.js            # Seul module qui appelle l'API (gestion des erreurs, traduction)
│   ├── pages/                 # Un point d'entrée par page
│   │   ├── home.js
│   │   ├── search.js
│   │   └── movie.js
│   ├── components/            # Fonctions qui créent des éléments d'interface
│   │   ├── movieCard.js       # Carte de film + squelettes de chargement
│   │   ├── movieDetails.js    # Fiche complète d'un film
│   │   ├── poster.js          # Affiche avec image de remplacement
│   │   └── status.js          # Zone de message (chargement, erreur…)
│   ├── data/
│   │   ├── trending.js        # Sélection des films en tendance (identifiants IMDb)
│   │   └── genres.js          # Traduction des genres en français
│   ├── utils/                 # Fonctions pures et réutilisables
│   │   ├── date.js            # Dates OMDb → jj/mm/aaaa
│   │   ├── debounce.js        # Temporisation de la recherche
│   │   ├── dom.js             # Création d'éléments sécurisée (textContent)
│   │   ├── rating.js          # Conversion et affichage des notes
│   │   └── url.js             # Paramètres d'URL
│   ├── styles/                # CSS découpé : variables, base, layout, composants
│   └── assets/poster-placeholder.svg
└── tests/                     # Tests unitaires des utilitaires
```

### Choix techniques

- **Films « tendance »** : OMDb ne fournit pas de classement de popularité. La sélection est donc une liste d'identifiants IMDb dans `src/data/trending.js`, facile à mettre à jour par les gérants. Chaque film est chargé avec `Promise.allSettled` : un film en erreur n'empêche pas l'affichage des autres.
- **Recherche en temps réel** : la saisie est temporisée (_debounce_ de 400 ms) pour ne pas envoyer une requête à chaque touche, et chaque nouvelle recherche **annule la précédente** (`AbortController`), ce qui évite d'afficher des résultats obsolètes. Le formulaire appelle `event.preventDefault()` : la page n'est jamais rechargée. L'URL est mise à jour avec `history.replaceState` pour retrouver la recherche après un retour arrière.
- **Sécurité** : tout le contenu venant de l'API est inséré avec `textContent` (jamais `innerHTML`), ce qui empêche l'injection de HTML.
- **Clé API** : lue depuis la variable d'environnement `VITE_OMDB_API_KEY` (fichier `.env` ignoré par Git).

## Responsive (mobile-first)

Les styles de base ciblent le mobile (grille de 2 colonnes, fiche empilée), puis des `@media (min-width: …)` adaptent la mise en page à la tablette (40rem / 48rem) et au desktop (64rem) : grille automatique, fiche film en deux colonnes avec affiche fixe.

## Accessibilité

- Structure sémantique : `header`, `nav`, `main`, `footer`, `article`, `section`, un seul `h1` par page et hiérarchie de titres respectée.
- Lien d'évitement « Aller au contenu principal » et focus clavier toujours visible.
- Navigation : la page courante est indiquée avec `aria-current="page"`.
- Les messages de chargement, d'erreur et le nombre de résultats sont annoncés aux lecteurs d'écran (`role="status"`, `aria-live="polite"`), les grilles en chargement portent `aria-busy`.
- Après « Charger plus », le focus est placé sur le premier nouveau film.
- Champ de recherche avec `label` visible, `role="search"` et aide liée par `aria-describedby`.
- Liens explicites : « En savoir plus » est complété par le titre du film pour les lecteurs d'écran.
- Images : `alt` descriptif pour l'affiche de la fiche film ; `alt=""` sur les cartes, car le titre est affiché juste à côté (évite une lecture en double).
- Contrastes conformes WCAG AA, zones cliquables d'au moins 44 px, respect de `prefers-reduced-motion`.
- Les résumés en anglais sont marqués `lang="en"` pour une prononciation correcte.

## Organisation Git

- `main` : version stable, livrée (tag `v1.0.0`).
- `develop` : branche d'intégration.
- `feature/*` : une branche par fonctionnalité, fusionnée dans `develop` avec `--no-ff` pour garder l'historique lisible :
  `feature/api-client`, `feature/design-system`, `feature/home-page`, `feature/search-page`, `feature/movie-page`, `docs/readme`.

Les messages de commit suivent la convention **[Conventional Commits](https://www.conventionalcommits.org/fr/)** : `feat(search): …`, `fix: …`, `style: …`, `docs: …`, `test: …`, `chore: …`.

```bash
git log --oneline --graph --all   # visualiser l'historique et les branches
```
