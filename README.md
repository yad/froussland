# Frouss' Land

Des livres dont tu es le héros (Week-End d'Enfer, bientôt Timothy Maclean), à lire sur téléphone.
La progression et le sac à dos sont enregistrés dans le navigateur (par livre et par personnage).

## Stack

React 19 · React Router 8 · Material UI 9 · Vite 8 · Vitest · ESLint 10 (Node ≥ 22.22)

## Commandes

```bash
npm install
npm run dev       # serveur de développement
npm run build     # build de production dans /build
npm run preview   # sert le build
npm test          # tests (logique du jeu + parcours dans le lecteur)
npm run lint
```

## Organisation

- `src/core/game.js` : règles du livre-jeu (choix conditionnels, objets, numéros cachés), pures et testées.
- `src/core/library.js` : séries, livres, personnages ; chaque livre est chargé à la demande.
- `src/core/inventory.js`, `progress.js`, `storage.js` : sauvegarde (localStorage, tolérant aux erreurs).
- `src/components/` : écrans (`Library`, `Reader`) et boîtes de dialogue.
- `src/core/books/` : le contenu des livres en JSON.

## Ajouter un livre

1. Générer `src/core/books/<Série>/<Titre>.json` depuis l'epub (voir ci-dessous).
2. Déclarer le livre dans `src/core/books/books.json` avec `"enabled": true`.
3. Mettre les images dans `public/images/` et les couvertures dans `public/covers/`.

## Générer les livres depuis les epub (`tools/`)

Les JSON de `src/core/books/<Série>/` sont **générés** : ne les modifiez pas à la main, corrigez
la source ou les règles du livre puis régénérez. Le générateur (ancien projet .NET
`froussland-generator`, porté en Node) lit les chapitres XHTML des epub, en déduit les suites
(« va au 53 »), les objets, les morts et les numéros cachés. Il vérifie que tous les renvois existent,
puis **joue le livre** avec les règles de l'application, pour Mimi et pour Éric, avec tous les contenus
de sac possibles : la génération échoue si un personnage ne peut pas atteindre la fin (le message
indique les suites qui lui sont fermées), et signale les paragraphes inaccessibles et les règles
du livre qui ne servent plus.

```bash
npm run tools:install     # une seule fois (installe cheerio dans tools/)
npm run generate          # écrit src/core/books/**/*.json
npm run generate:check    # ne rien écrire, échoue si un JSON diffère de la génération
npm run tools:test
```

- `tools/data/<epub>/` : chapitres `*_cNN.xhtml` de chaque epub (un epub extrait tel quel, avec son
  dossier `OEBPS`, est accepté). Les images ne sont pas nécessaires : seul leur chemin est repris.
- `tools/lib/books/` : règles de chaque livre (objets à ramasser, « si tu possèdes », paragraphes
  où l'on meurt, écrans d'ordinateur, coquilles à corriger). Un livre se déclare dans `index.js`.
- Options : `npm run generate -- --book Reflets`, `--data <dossier>`, `--out <dossier>`.

## Déploiement

`public/_redirects` redirige toutes les routes vers `index.html` (Netlify). Le build reste dans `build/`.
