# DevHire — Startup Engineering Job Board (KPI Labs 1–4, Variant 09)

Course project for **Web Technologies & Web Design** (Igor Sikorsky Kyiv Polytechnic Institute, IASA / ННІПСА).

- **Figma Design System & Mockups (Lab 1 — 12/12):** https://www.figma.com/design/2dlw2akhQAmwojBIlyeL9R
- **Selected Variant:** **#09 — Startup Job Board (IT)** (`Home`, `Jobs`, `Job Details`, `Apply`)

---

## Tech Stack

- **Build & Dev Server:** Vite 6 + EJS server-time partials (`header.ejs`, `footer.ejs`, `card.ejs`)
- **Markup (Lab 2 — 12/12):** Semantic HTML5 (`header`, `nav`, `main`, `section`, `article`, `aside`, `footer`, `dl`, `table` with `caption` & `th[scope]`, `fieldset`/`legend`), responsive `<picture>` & `srcset` (`WebP` + `JPEG` in `640w`, `1280w`, `1920w`), Schema.org `JobPosting` JSON-LD, WAI-ARIA landmarks, `data-i18n` dictionary (`src/i18n/en.json`).
- **Styles (Lab 3 — 12/12):** Dart Sass (`SCSS`) with **7-1 Architecture** (`abstracts`, `vendors`, `themes`, `base`, `layout`, `components`, `pages` + pure `@use` `main.scss`), strict **BEM**, Mobile-First (`360px` → `768px` → `1280px`), `rem()`/`tint()`/`shade()`/`space()` functions, `media-up`/`container`/`flex`/`grid-cols`/`text-style`/`focus-ring`/`transition` mixins, **custom 12-column flexbox grid (`row` & `col` mixins with gutters)**, utility classes, `@media print`, and GPU-safe `opacity`/`transform` animations.
- **JavaScript & API (Lab 4 — 12/12):** Modular vanilla ES2023 classes (`HttpClient` on `axios`, `RequestCache` with 60s TTL & mutation invalidation, `ItemService`, `ListView`, `DetailsView`, `FormView`, `Paginator` reading `X-Total-Count`, `HashRouter` handling `#/list`, `#/item/:id`, and unknown routes), URL state (`URLSearchParams` + `history.pushState` + `popstate`), Constraint Validation API + `localStorage` form drafts, and **optimistic bookmark/like updates (`♥`) with automatic rollback** when the API is offline.
- **Linters:** `ESLint 9` + `Stylelint 16` (`stylelint-config-standard-scss` + `stylelint-order`).

---

## How to Run Locally (Both API & Frontend Required!)

> **Note on Live Preview:** Static preview (`docs/` / `gh-pages`) renders all 4 responsive HTML/SCSS pages, while full dynamic filtering, pagination, form `POST`, and optimistic `PATCH` require running the local `json-server` backend alongside Vite.

### Option A — Single command (starts both `json-server` on `:3001` and `Vite` on `:5173`)
```bash
npm install
npm start
```
*(On Windows, you can also double-click `Start_DevHire_Labs.bat`.)*

### Option B — Separate terminals
```bash
# Terminal 1: Local REST API with 300ms realistic network delay
npm run api
# -> http://localhost:3001/jobs?_page=1&_limit=6

# Terminal 2: Vite Frontend Dev Server
npm run dev
# -> http://localhost:5173
```

### Linting & Production Build
```bash
npm run lint      # Runs both ESLint (JS) and Stylelint (SCSS 7-1)
npm run build     # Outputs static gh-pages build into ./docs
npm run preview   # Previews production build locally
```

---

## `db.json` Structure (Lab 4)

- **`jobs` (32 records):** `id`, `title`, `companyId`, `companyName`, `category`, `level` (`junior` | `middle` | `senior`), `workMode` (`remote` | `hybrid` | `onsite`), `salaryMin`, `salaryMax`, `likes`, `publishedAt`, `cover`, `summary`, `responsibilities`, `requirements`, `tags`.
- **`companies` (8 records):** Linked via `companyId` (`GET /jobs/:id?_expand=company`).
- **`reviews` (3 records):** Embedded via `jobId` (`GET /jobs/:id?_embed=reviews`).
- **`applications` (`[]` initially empty):** Target collection for `POST /applications` from `form.html`.

---

## SCSS 7-1 Architecture Overview (Lab 3)

```text
src/scss/
├── abstracts/   (_variables.scss, _functions.scss, _mixins.scss, _index.scss — emits 0 CSS alone)
├── vendors/     (_normalize.scss, _index.scss)
├── themes/      (_default.scss CSS custom properties, _index.scss)
├── base/        (_reset.scss, _typography.scss, _animations.scss, _utilities.scss, _print.scss)
├── layout/      (_grid.scss, _header.scss, _nav.scss, _footer.scss)
├── components/  (_button.scss, _input.scss, _badge.scss, _card.scss, _pagination.scss, _table.scss)
├── pages/       (_home.scss, _details.scss, _form.scss)
└── main.scss    (exclusively @use statements)
```
