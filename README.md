# Vinh Tran — Tarot Deck Portfolio

An interactive, tarot-inspired portfolio built with React and Vite. The experience centers around an engraved deck of five Major Arcana cards, each representing a section of my portfolio.

The deck sits at the center of the screen. Opening it reveals five cards that rise and fan into a spread. Selecting a card triggers an animated flip and expansion into its corresponding page.

The visual design features two themes: a dark palette of black, silver, and muted gold, and a light palette inspired by paper and ink. Engraved illustrations, subtle motion, and celestial details bring the experience to life.

## Getting Started

### Prerequisites

- Node.js 18 or newer
- npm

### Installation

Clone the repository, install dependencies, and start the development server:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

## Build & Deployment

### Production Build

```bash
npm run build
```

The production build is generated in the `dist/` directory.

To preview the production build locally:

```bash
npm run preview
```

### Deployment

The project can be deployed to Vercel or Netlify.

| Setting | Value |
|---|---|
| Build command | `npm run build` |
| Output directory | `dist` |

Vercel uses `vercel.json` to configure the output directory. Netlify can use the settings above directly.

## Project Structure

### Application & Content

| File | Description |
|---|---|
| `src/App.jsx` | Main application, deck interaction, card spread, and page transitions |
| `src/data/content.js` | Portfolio content, card metadata, and page entries |
| `src/data/resume.tex` | LaTeX source for the downloadable resume |
| `src/styles.css` | Layout, typography, themes, and animations |

### Artwork & Visual Effects

| File | Description |
|---|---|
| `src/art/cards.jsx` | Engraved illustrations for the five Major Arcana cards and card back |
| `src/art/TarotBox.jsx` | Engraved deck box illustration |
| `src/art/PageBackdrops.jsx` | Animated, engraved backgrounds for each portfolio page |
| `src/art/shapes.js` | Shared drawing helpers |
| `src/art/EngravingDefs.jsx` | Shared engraving patterns and SVG definitions |

### Components, Hooks & Themes

| Directory / File | Description |
|---|---|
| `src/components/` | Page layouts, navigation, theme toggle, and visual effects |
| `src/hooks/useCanvasLoop` | Shared setup for the two animation canvases |
| `src/theme/tokens.js` | Theme colors for illustrations, canvases, and browser UI |
| `src/theme/transition.js` | Day/night transitions using View Transitions with a snapshot fallback |

## Experience & Interactions

### The Deck

The portfolio opens with a centered, engraved deck box. Clicking it moves the box downward, opens the lid, and reveals five Major Arcana cards.

The cards rise from the box and fan into a spread. Their engraved illustrations draw themselves in as they appear.

- The deck's engraved sun rotates while the box is hovered or focused.
- Each card has a subtle, independent animation that activates on hover.
- A small italic label appears beneath each card, identifying the section it opens.
- Hovering over a card brightens its label while softening the others.

The spread automatically adapts to the available space, switching between a single fanned row and two rows to maximize card size.

### Opening a Page

Selecting a card triggers a transition that begins at its exact position in the spread.

The card lifts, flips, and expands to fill the screen. Once the transition completes, the page content fades into view.

Each page features:

- A centered column of portfolio entries.
- A full-width engraved background unique to the selected card.
- Navigation back to the deck and between the other cards.
- A page-specific browser title, such as `Work · Vinh Tran`.

Closing a page returns the card to its original position in the spread.

### Engraved Page Backgrounds

Each Major Arcana card has its own animated scene. The backgrounds are drawn in a muted, engraved style and crossfade when switching between pages.

| Card | Scene |
|---|---|
| The Hermit | A lantern illuminates drifting mountain mist beneath the phases of the moon. |
| Wheel of Fortune | Planets travel along orbital paths between turning rims and drifting clouds. |
| The Magician | Light flows around an infinity loop, surrounded by rotating magic circles and orbiting satellites. |
| The Star | Shooting stars and a Milky Way overlook rippling water. |
| The Sun | Heat rises from the sun as clouds drift and flowers sway above an ivy-covered wall. |

## Themes & Visual Design

The portfolio includes a dark and a light theme, both designed around the engraved illustrations.

The sun and moon button along the bottom edge of the frame controls the theme.

- The dark theme uses black, silver, and muted gold.
- The light theme uses a paper-and-ink palette.
- First-time visitors inherit their system color preference.
- The selected theme is saved in the browser.

Theme changes use the browser's View Transitions API when available, with a snapshot fallback for unsupported browsers.

The day transition expands outward from the theme button in a circular reveal. The night transition reverses the effect, closing back into the button.

### Changing the Colors

Theme colors are defined in two places.

**Application colors:** Edit the CSS variables in section 2 of `src/styles.css`.

- `.app` defines the dark theme.
- `.app[data-theme="light"]` defines the light theme.

All theme-specific page colors, shadows, textures, and cursor-light colors are defined in these blocks.

**Illustration and canvas colors:** Edit the `THEMES` object in `src/theme/tokens.js`.

This includes:

- `INK` — card engraving
- `SKY_INK` — sky illustrations
- `PAPER` — card stock
- `LINE` and `BOX` — deck box
- Star-field colors
- `META` — browser theme color

Some colors appear in both files. Corresponding CSS variables are marked with comments referencing `tokens.js`.

## Accessibility & Responsive Design

### Responsive Layout

The homepage is designed to fit within a single screen, while opened portfolio pages are scrollable.

Card sizes are calculated from the available space beneath the heading. The spread automatically switches between one and two rows depending on which layout allows the cards to appear larger.

On touch devices, the pointer light is disabled while the star field remains responsive to touch.

### Keyboard & Screen Reader Support

- The deck and cards are accessible through keyboard navigation.
- Enter opens the focused deck or card.
- Focus remains within an open page.
- Escape closes the page and returns focus to the originating card.
- Opening and closing the deck is announced to screen readers.

### Reduced Motion

Reduced-motion support is planned but not yet implemented.

The intended behavior is to preserve essential glides and fades while disabling more intensive effects, including 3D flips, spinning, twinkling, line drawing, sparkle trails, and pointer trails.

## Resume Generation

The resume is maintained in LaTeX at `src/data/resume.tex`, alongside the portfolio content.

Every production build compiles the LaTeX source into `public/resume.pdf`, which the website serves at `/resume.pdf`.

### Available Scripts

```bash
npm run resume
```

Compiles the resume independently so it can be checked before deployment.

```bash
npm run build
```

Compiles the resume and builds the production website.

### Compilation

The resume is compiled using [LaTeX-on-HTTP](https://github.com/YtoTech/latex-on-http), a public LaTeX compilation service.

No API key, account, or local LaTeX installation is required.

The compilation script is located at `scripts/build-resume.mjs`.

The build process handles failures as follows:

- **LaTeX errors:** The build stops and reports the error, including its line number.
- **Compilation service outages:** The build retains the last successfully compiled `public/resume.pdf` and continues.

The existing PDF is committed to the repository to ensure a working fallback is available.

After updating the resume, run `npm run resume` and commit the updated PDF alongside the LaTeX source.

### Using a Different Compiler

To use another LaTeX-on-HTTP server, such as a self-hosted instance, configure the `LATEX_API_URL` environment variable to point to its `/builds/sync` endpoint.

## Search Engine Optimization

The website includes metadata and structured data to support search engine indexing and link previews.

### Metadata & Structured Data

`index.html` contains:

- Page title and description.
- Canonical URL.
- Open Graph metadata for LinkedIn, iMessage, and Slack.
- Twitter/X link preview metadata.
- Person structured data linking to my LinkedIn, GitHub, and resume.

The metadata assumes the website is hosted at `https://vtran.org/`.

If the domain changes, update the references in:

- `index.html`
- `public/robots.txt`
- `public/sitemap.xml`

### Link Previews

The social sharing image is located at `public/og-image.jpg` and measures 1200 × 627 pixels.

### Crawling & Indexing

The repository includes:

- `public/robots.txt` — crawling instructions for search engines.
- `public/sitemap.xml` — URLs available for indexing.

After deployment, add the website to [Google Search Console](https://search.google.com/search-console/) and submit `https://vtran.org/sitemap.xml` to help Google discover the site.

### JavaScript & Accessibility Fallbacks

Visitors and crawlers without JavaScript receive a short summary of the portfolio, with links to the resume and profile pages.

## Development Conventions

### CSS Naming

- Components use kebab-case classes, such as `.deck-box`, `.card-label`, and `.page-nav`.
- State classes use `is-*` or `has-*` prefixes.
- `fx-*` classes control engraving animations, which activate only while the cards are hovered.
- `scene-*` classes control the animated page backgrounds.

### Stylesheet Organization

`src/styles.css` is organized into 17 numbered sections, listed at the top of the file.

- Section 1 contains shared design tokens, including typography, spacing, and motion.
- Section 2 contains theme colors.
- Section 16 contains responsive layout rules.

The remaining sections are organized around the corresponding visual components and effects.

## Updating the Portfolio

Most content updates can be made without modifying the application code.

| Update | File |
|---|---|
| Profile, work, projects, courses, and skills | `src/data/content.js` |
| Card labels, numerals, arcana, and descriptions | `src/data/content.js` |
| Resume | `src/data/resume.tex` |
| Page colors and theme styling | `src/styles.css` |
| Engraving and canvas colors | `src/theme/tokens.js` |
| Card illustrations | `src/art/cards.jsx` |
| Page background illustrations | `src/art/PageBackdrops.jsx` |
| Deck box illustration | `src/art/TarotBox.jsx` |
| Card spread layout and animation timings | `src/App.jsx` |

The deck spread layouts (`FAN` and `ROWS`) and animation timings are defined as named constants near the top of `src/App.jsx`.

For routine content changes, start with `src/data/content.js` or `src/data/resume.tex`.

