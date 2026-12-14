# Isaac Gamble — portfolio

A small, personal site about forward-deployed engineering. Built with React, TypeScript, and Vite; hosted at [eyzick.com](https://eyzick.com).

The page describes my work and background without naming employers, customers, or professional projects. A small side-project section links to Blendle. As you scroll, a dot follows the field-note sketch and the path moves into a progress indicator at the top of the page. Reduced-motion preferences use a simple progress bar instead. The arcade is collapsed by default; game components load when opened and unmount when closed. The production build supports offline use through a service worker.

## Development

Use Node.js 22.12+ and npm.

```sh
npm ci
npm run dev
```

- `npm run lint` checks the source.
- `npm run build` runs TypeScript and creates the production build in `dist/`.
- `npm run preview` serves that build locally.
- `npm run deploy` publishes to GitHub Pages. The repository also has a Pages deployment workflow.

## Content and styling

- `src/components/Hero.tsx`: introduction and contact links.
- `src/components/Skills.tsx`: how I work.
- `src/data/portfolio.ts`: general background copy.
- `src/components/FieldNote.tsx` and `FieldNote.css`: the scroll-driven sketch and progress indicator.
- `src/components/Games.tsx` and `games/`: optional arcade.
- `src/index.css`: layout, typography, palette, and responsive rules.
- `public/`: favicon, social preview, and install icons.

Typography uses system fonts, so the page needs no external font request. Navigation and the process sketch support keyboard use, and motion respects the system preference.
