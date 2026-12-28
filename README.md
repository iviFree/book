# Alonso Antúnez · Book

Portfolio of Alonso Antúnez, accessibility & UX specialist and front-end developer.

- React + TypeScript + Vite
- Reeded glass in plain WebGL2 (`src/ui/glass.ts`); the site also works without it
- Light and dark versions (`src/theme.tsx`); project tints for both in `src/tracks.ts`
- X-ray (`src/ui/xray.ts`): draws the page's own regions, headings, tab order, alt text and contrast, read live from the document
- Bilingual (EN / ES): all copy lives in `src/content.ts`
- Deployed on Vercel (`vercel.json`)

```bash
npm install
npm run dev     # local development
npm run build   # production build in dist/
```
