# Vinh Tran — tarot deck portfolio

A tarot-deck portfolio built with React and Vite, with a dark theme (black, silver and muted gold) and a light theme (paper and ink). A deck box sits in the middle of the screen; click it and it glides down, the lid opens, and five engraved Major Arcana cards rise out and fan into a spread. Click a card and it flips over and grows into that section's page.

## Run it

You need Node.js 18 or newer.

```bash
npm install
npm run dev
```

Then open the address Vite prints (usually http://localhost:5173).

## Build and deploy

```bash
npm run build      # outputs to dist/
npm run preview    # serves dist/ locally to check it
```

On Vercel, use build command `npm run build`; `vercel.json` sets the output directory to `dist`. On Netlify, use build command `npm run build` and output directory `dist`.

## Where things live

- `src/data/content.js` — all text: your profile, the five cards (label, numeral, arcana, one-line description), the content of each page (work, projects, courses, skills). Edit this first.
- `src/App.jsx` — the page itself: the deck box, the spread, hover behaviour and the flip-and-grow into each page. The spread layouts (`FAN` and `ROWS`, in card widths) and the timings are named constants at the top.
- `src/theme/transition.js` — the day/night reveal (View Transitions, with a snapshot fallback).
- `src/art/cards.jsx` — the five engraved cards (Hermit, Wheel of Fortune, Magician, Star, Sun), and the card back.
- `src/art/PageBackdrops.jsx` — the muted engraved scene behind each card's page, each with its own slow motion: the Hermit's lantern pulsing light over drifting mountain mist under an arc of moon phases, planets travelling the Wheel's orbits between turning rims and drifting clouds, light flowing around the Magician's infinity loop between two turning magic circles with orbiting satellites, under light that pours from above and rises from below, shooting stars and a Milky Way over the Star's rippling water, and heat rising off the Sun while clouds drift over and its flowers sway above an ivy-covered wall. Switching between pages crossfades one scene into the next.
- `src/art/TarotBox.jsx` — the engraved deck box.
- `src/art/shapes.js` and `src/art/EngravingDefs.jsx` — drawing helpers and the shared hatching patterns.
- `src/components/` — `CardPage` (the open page), `SectionBody` (the entries on each page), `ThemeToggle` (the sun and moon), the background and effects (`Heavens`, `ConstellationField`, `Sky`, `CursorLight`, `CelestialWheel`, `Letters`).
- `src/hooks/` — `useCanvasLoop` (shared setup for the two canvases).
- `src/theme/tokens.js` — the colours the engravings and canvases are drawn in for both themes, the SVG font stacks, and the saved theme choice.
- `src/styles.css` — layout, type, colours and animation, in 17 numbered sections listed at the top of the file. Shared design tokens (type, spacing, motion) are in section 1; every theme colour is in section 2; responsive rules are together in section 16.

## Behaviour worth knowing

- **Light and dark mode:** the sun and moon button on the bottom edge of the frame switches themes. Day opens out of the button in a widening circle; night closes in, with the day shrinking back into the button. This uses View Transitions where the browser has them and a snapshot fallback elsewhere. The choice is saved in the browser, and first-time visitors get their system setting.
- **The deck box:** the sun on the deck box turns while the box is hovered or focused.
- **The cards:** five engraved Major Arcana in `src/art/cards.jsx`. Every line draws itself in as the cards come out of the box, and each card's details move only while it is hovered.
- **Card labels:** once the cards land, a small italic label under each one names the page it opens (the card's `label` in `src/data/content.js`). The label under the hovered card brightens; the others soften.
- **Opening a card:** the card lifts from exactly where it is drawn, flips and grows to fill the screen, and the page's text fades in once it lands. Each page is one centred column of entries over a muted, full-width engraved scene for that card, and links back to the deck and to the other cards. Closing returns the card to its spot in the spread.

- **Responsive:** card size is worked out from the space below the heading, and the spread switches between one fanned row and two rows, whichever lets the cards be larger. The homepage is always exactly one screen; only an opened page scrolls.
- **Keyboard and screen readers:** Tab reaches the deck and the cards, Enter opens them, focus stays inside an open page, and Escape closes it and returns focus to the card. Opening and closing the deck is announced.
- **Reduce Motion (not yet implemented):** the intent is that if a visitor has it turned on, the glides and fades stay, and the 3D flip, spinning, twinkling, line drawing, sparkle trail and pointer trail are switched off.
- **Touch screens:** the pointer light is not drawn on phones and tablets; the star field still responds to touch.

## Changing the colours

- Page colours, shadows, textures and the cursor light for both themes are CSS variables in section 2 of `src/styles.css`: the dark theme under `.app`, the light theme under `.app[data-theme="light"]`. Nothing else in the stylesheet refers to a theme, so changing a theme means editing only that block.
- Engraving and canvas colours for both themes are in `THEMES` in `src/theme/tokens.js`: `INK` (card engraving), `SKY_INK` (the sky), `PAPER` (card stock), `LINE` and `BOX` (the deck box), the star-field colours and `META` (the browser bar colour). A few values appear in both files; each is marked "matches tokens.js" in the CSS.

## Naming

- Components use plain kebab-case classes (`.deck-box`, `.card-label`, `.page-nav`); states are `is-*` or `has-*`.
- `fx-*` classes are the engravings' own motion (on the cards they move only while hovered); `scene-*` classes are the page backdrops' motion.

## The resume

The resume is written in LaTeX at `src/data/resume.tex`, next to `content.js`, so everything you edit to update the portfolio lives in `src/data/`. Every build compiles it into `public/resume.pdf`,
which the site links to as `/resume.pdf`, so editing the `.tex` file and pushing is all it takes to update it.

- `npm run resume` compiles just the resume, so you can check it before pushing.
- `npm run build` (what Vercel runs) compiles the resume, then builds the site.

It compiles through LaTeX-on-HTTP (https://github.com/YtoTech/latex-on-http), a free public LaTeX compiler:
no API key, no account, and no LaTeX installed anywhere. The script is `scripts/build-resume.mjs`.

- If the `.tex` has a LaTeX error, the build stops and prints the error with its line number,
  so a broken resume is never published.
- If the compile service is down or can't be reached, the build keeps the last good
  `public/resume.pdf` and carries on, so an outage never takes the site down. That's why
  `public/resume.pdf` stays committed: commit it after running `npm run resume` so the fallback is current.
- To use a different LaTeX-on-HTTP server (for example one you host yourself), set the
  `LATEX_API_URL` environment variable to its `/builds/sync` address.

## Search engines and link previews

- `index.html` holds the page title, description, canonical address, link-preview tags (Open Graph for
  LinkedIn, iMessage and Slack; Twitter/X cards) and structured data describing you as a Person, with
  links to LinkedIn, GitHub and the resume. They all assume the site lives at **https://vtran.org/**;
  if the address changes, search `index.html`, `public/robots.txt` and `public/sitemap.xml` for `vtran.org`.
- `public/og-image.jpg` (1200 × 627) is the image shown when the link is shared.
- `public/robots.txt` and `public/sitemap.xml` tell search engines what to crawl. After deploying,
  add the site in Google Search Console and submit `https://vtran.org/sitemap.xml` to get it indexed sooner.
- The tab title follows the open card ("Work · Vinh Tran").
- Visitors and crawlers without JavaScript see a short summary with links to the resume and profiles.
