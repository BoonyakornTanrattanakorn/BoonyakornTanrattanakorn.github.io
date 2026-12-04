# Boonyakorn Tanrattanakorn — Portfolio

Engineering portfolio built with **React 19** and **Vite**, statically prerendered to HTML at build time with client-side hydration, interactive 3D model viewers (`@google/model-viewer`), dark/light theme support, and an embedded CV generated via [RenderCV](https://github.com/rendercv/rendercv).

**Live Site:** [https://boonyakorntanrattanakorn.github.io/](https://boonyakorntanrattanakorn.github.io/)

---

## Project Structure

```
portfolio/
├── CV/
│   ├── CV.yaml                     # RenderCV source definition
│   └── README.md                   # Local RenderCV regeneration notes
├── public/                         # Static files copied verbatim to dist/
│   ├── assets/
│   │   ├── avatar.jpg              # Profile avatar photo
│   │   └── vendor/
│   │       └── meshopt_decoder.js  # Meshopt decoder for compressed GLB models
│   ├── CV/
│   │   ├── Boonyakorn_Tanrattanakorn_CV.html
│   │   └── Boonyakorn_Tanrattanakorn_CV.pdf
│   └── favicon.svg
├── scripts/
│   ├── build.js                    # Vite SSR + client build & HTML prerenderer
│   ├── preview.js                  # Local static HTTP preview server
│   ├── validate-content.js         # Content metadata and media validator
│   └── verify-artifacts.js         # Production dist/ artifact verifier
├── site/
│   ├── content/
│   │   ├── profile.js              # Profile info, social links, and CV paths
│   │   ├── projects/<slug>/        # Self-contained project folder (meta.json, Body.jsx, media)
│   │   └── websites/<id>/          # Self-contained website folder (meta.json, screenshot)
│   └── src/
│       ├── components/             # Shared UI & layout components
│       ├── content/                # Vite import.meta.glob content loader & validator
│       ├── features/collections/   # Search, sort, tag filters, card grid
│       ├── pages/                  # Page components (Home, Profile, Collection, CV, Detail, 404)
│       ├── theme/                  # Dark/light theme context & toggle
│       ├── utils/                  # Path, media, date, and HTML utilities
│       ├── App.jsx                 # Root app & client navigation interceptor
│       ├── entry-client.jsx        # Client hydration entrypoint
│       ├── entry-server.jsx        # SSR prerender entrypoint
│       ├── routes.js               # Canonical route & manifest definitions
│       └── styles.css              # Design tokens, layout, and component styles
├── tests/                          # Vitest test suite
├── eslint.config.js
├── index.html                      # Vite HTML shell
├── package.json
└── vite.config.js
```

---

## Development Commands

Requires **Node.js >= 20.0.0**.

| Command | Description |
|---|---|
| `npm run dev` | Starts Vite local development server with HMR. |
| `npm run build` | Builds SSR & client bundles and prerenders all pages into `dist/` (default base `/`). |
| `npm run preview` | Serves `dist/` locally over HTTP to verify production static behavior. |
| `npm test` | Runs the Vitest test suite. |
| `npm run lint` | Runs ESLint across all JavaScript and JSX files. |
| `npm run validate:content` | Validates project/website `meta.json` schemas, `order` fields, and referenced media. |
| `npm run verify:artifacts` | Verifies all prerendered HTML pages, CV files, and public assets inside `dist/`. |
| `npm run check` | Runs `lint`, `test`, and `validate:content` in sequence. |
| `npm run deploy` | Runs `predeploy` (`check`, `build`, `verify:artifacts`) and publishes `dist/` to `gh-pages`. |

### Base Path Override

Production builds default to root `/` for `https://boonyakorntanrattanakorn.github.io/`. To build or preview under a subpath:

```bash
BASE_PATH=/subpath/ npm run build
npm run preview -- --base /subpath/
```

---

## Content Management

Projects and websites are discovered automatically at build time via `import.meta.glob` from `site/content/`.

### Adding a Project

1. Create a single self-contained folder `site/content/projects/<slug>/` containing:
   - Any co-located media files (images, `.glb` models, etc.).
   - `meta.json` with required metadata and a numeric `order` field controlling display order:
     ```json
     {
       "order": 10,
       "title": "Project Title",
       "role": "Role / Specialization",
       "date": "2026",
       "organization": "Organization or University",
       "tags": ["Embedded", "C++", "STM32"],
       "thumbnail": "thumbnail.jpg",
       "summary": "Short 1-2 sentence description of the project."
     }
     ```
   - `Body.jsx` exporting the project writeup component (receiving `{ base, slug, media }`, where `media('file.png')` resolves co-located assets).
2. Run `npm run validate:content` and `npm test` to verify metadata, media paths, and rendering.

### Adding a Website

1. Create a single self-contained folder `site/content/websites/<id>/` containing:
   - A co-located screenshot image.
   - `meta.json` with required fields, `order`, `url`, and `status` (`"live"`, `"wip"`, or `"archived"`):
     ```json
     {
       "order": 3,
       "title": "Website Name",
       "url": "https://example.com",
       "role": "Full-Stack Developer",
       "date": "2026",
       "organization": "Personal Project",
       "status": "live",
       "tags": ["React", "TypeScript"],
       "thumbnail": "screenshot.png",
       "summary": "Summary of the web application."
     }
     ```
2. Run `npm run validate:content` to verify the entry.

---

## CV Regeneration (RenderCV)

The CV source lives in [`CV/CV.yaml`](CV/CV.yaml) and its rendered outputs are served from `public/CV/` (copied into `dist/CV/` during Vite builds; paths are configured in [`site/content/profile.js`](site/content/profile.js)).

To regenerate the CV locally (requires Python 3.10+ and RenderCV):

```bash
python -m venv .venv
source .venv/bin/activate    # On Windows: .venv\Scripts\activate
pip install "rendercv[full]==2.6.*"
rendercv render CV/CV.yaml
```

After rendering, copy the updated HTML and PDF files into `public/CV/`:
- `public/CV/Boonyakorn_Tanrattanakorn_CV.html`
- `public/CV/Boonyakorn_Tanrattanakorn_CV.pdf`

Commit both `CV/CV.yaml` and the updated files in `public/CV/`. (Intermediate `.typ` and `.md` RenderCV exports in `CV/` are gitignored.)

---

## Deployment (GitHub Pages via `gh-pages`)

Deployment runs locally via [`gh-pages`](https://www.npmjs.com/package/gh-pages) without GitHub Actions:

1. **One-time GitHub repository setup:**
   Open **Settings → Pages → Build and deployment → Source: Deploy from a branch → `gh-pages` / `(root)`** and save.
2. **Publish updates:**
   ```bash
   npm run deploy
   ```
   This runs `predeploy` (`npm run check && npm run build && npm run verify:artifacts`) and pushes the contents of `dist/` (including dotfiles and `.nojekyll`) to the `gh-pages` branch, serving the live site at [https://boonyakorntanrattanakorn.github.io/](https://boonyakorntanrattanakorn.github.io/).
