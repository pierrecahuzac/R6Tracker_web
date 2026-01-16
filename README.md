# R6Tracker — Frontend

Description
- Application frontend React + TypeScript pour R6Tracker : interface utilisateur pour créer/mettre à jour des parties, rounds, consulter les statistiques et gérer le profil.

Stack
- React 19 + Vite
- TypeScript
- Axios, React Router, React Query, React Toastify
- Sass + TailwindCSS

Prérequis
- Node 18+
- npm ou yarn

Variables d'environnement (Vite)
- `VITE_NODE_ENV` — `development` | `production`
- `VITE_PUBLIC_BASE_API_DEV_URL` — URL backend en dev (ex: http://localhost:5000)
- `VITE_PUBLIC_BASE_API_URL` — URL backend en prod

Installation & développement
```bash
cd app
npm install
# Développement
npm run dev
```

Build & déploiement
- Build production : `npm run build`
- Docker (si configuré) : `npm run up` / `npm run down`
- Le frontend est prévu pour un déploiement (ex: Vercel). Le fichier `vercel.json` est présent.

Structure importante
- `src/App.tsx` — routes principales
- `src/contexts/gameContext.tsx` — gestion de l'état global (player, game, round, score)
- `src/functions/baseURL.tsx` — sélection de l'URL d'API via `import.meta.env`
- `src/pages/` — pages: home, signin, signup, stats, maps, operator, sideChoice, round, endGame, player

Persistence & session
- La session front utilise `fetchUser()` (endpoint backend) et stocke localement un `gameId` pour restaurer une partie active.

Scripts utiles (`package.json`)
- `dev` — démarre Vite en dev
- `build` — compilation production
- `up` / `down` — docker compose up/down (si dockerfile présent)

Conseils
- Vérifier que les variables Vite sont définies lors du déploiement (Vercel ou CI).
- Ajouter des tests unitaires (Jest / Testing Library) pour les composants critiques.
# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
