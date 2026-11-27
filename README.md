# Portfolio

Personal site — React, TypeScript, Vite, Tailwind CSS, Framer Motion, React Three Fiber / Three.js, Lenis.

## Scripts

```bash
npm run dev      # local dev
npm run build    # production build
npm run preview  # preview build
npm run lint
```

MIT licensed.

## Structure

Two sites ship from this repo, picked per page load in `src/Root.tsx`:

- **Current site** at `/` lives in `src/v2`. Light editorial design, no animation libraries. Routes: `/` and `/work/<slug>`. Copy specific to this design is in `src/v2/content.ts`; facts (projects, roles, testimonials) come from `src/data/site.ts`.
- **Archived v1** at `/v1` is `src/App.tsx` plus `src/components`, `src/context` and `src/hooks`. It is lazy-loaded, so three.js, framer-motion and lenis only download on `/v1`. Its URL scheme (`/v1/about`, `/v1/portfolio`, `/v1/projects?work=<slug>`) is prefixed through `src/lib/base-path.ts`.

Old root-level links such as `/projects?work=albi` or `/about` redirect to their place in the current site.

The hero's italic line ("whole thing.") is drawn from the font's real outlines so it can be handwritten in on load. If you change `hero.headlineItalic` in `src/v2/content.ts`, regenerate `src/v2/hero-glyphs.ts` with `scripts/hero-glyphs.mjs` (steps are at the top of that file). Until then the line shows as plain text without the handwriting.

## Firebase Analytics setup

2. Fill in all `VITE_FIREBASE_*` values from your Firebase web app config.
3. Ensure Google Analytics is enabled for your Firebase project.

The site tracks:
- Page views
- Section visibility (first in-view)
- Navigation interactions (desktop + mobile)
- CTA clicks
- External/social/email link clicks
- Theme toggles and back-to-top clicks