# CLAUDE.md

La Bête: bilingual (fr-CA default, en-CA) server-rendered storefront for handmade jewellery and leather goods. Nuxt 4 + Vue 3 SSR, product/cart data from **Swell**, editorial content from **Prismic**, deployed on **Vercel**.

## Environment

- **Node 22 is required** (`.nvmrc` = 22, `engines` = `>=22.22.3 <23`). Run `nvm use` first; under Node 18 Vite/rolldown crash with `node:util does not provide an export named 'styleText'`.
- Package manager: **yarn** (`yarn.lock`, `vercel.json` uses `yarn install` / `yarn build`). Do not add `package-lock.json`.
- `.env` (gitignored) must provide `SWELL_STORE_ID`, `SWELL_PUBLIC_KEY`, `SWELL_SECRET_KEY`. `VERCEL_ENV` controls production vs preview behaviour (see Swell below). Never print or commit secrets.

## Commands

| Task | Command |
| --- | --- |
| Dev server (http://localhost:3000) | `yarn dev` |
| Production build | `yarn build` |
| Preview build | `yarn preview` |
| Tests (watch) | `yarn test` |
| Tests (single run) | `yarn vitest run` / `yarn vitest run tests/stores/cart.test.ts` |
| SCSS lint | `yarn lint:sass` |
| Regenerate `.nuxt` types | `yarn postinstall` (`nuxt prepare`) |

No ESLint or typecheck script is defined.

## Layout

- `pages/` – routes. Each page calls `defineI18nRoute({ paths: { fr, en } })` (i18n `customRoutes: 'page'`), e.g. `/produits/produit/[slug]` ↔ `/products/product/[slug]`. Add both paths for every new page.
- `components/` – auto-imported Vue components (mix of `<script setup>` and Options API).
- `stores/` – Pinia stores (`main`, `cart`, `product`). The `store/` dir is an empty Nuxt 2 leftover.
- `composables/` – `useProductApi` (Swell product source switch), `usePriceFormat` (locale-aware CAD formatting).
- `utils/` – `productSeo.ts` (meta/JSON-LD), `swellImage.ts` (`withSwellImageWidth`), `productConstants.js` (localized category slug maps).
- `server/api/products/` + `server/utils/swellBackend.ts` – preview-only Swell Backend API proxy.
- `plugins/` – `01.swell.ts` (init swell-js, re-init on locale switch, provides `$swell`), `02.init.server.ts` (loads Swell categories + Prismic `settings`/`newslettermodal`/`message_modal` into the main store), `bootstrap.client.ts` (Bootstrap JS bundle).
- `locales/fr.js`, `locales/en.js` – UI strings; keep keys in sync in both files.
- `assets/styles/` – SCSS: `application.scss` imports Bootstrap, then `config/`, `base/`, `modules/`, `specific/` partials. Colours/variables in `config/_settings.scss` (brand gold `$gold: #bb9842`).
- `public/` – static assets served at `/` (favicons, Font Awesome, `ga.js`, placeholders).
- Legacy / ignore: `static/`, `dist/`, `middleware/*.js` (Nuxt 2 signatures, not used), `modules/` (empty), `.output/`, `yarn-error.log`.

## Swell (commerce)

- Production (`VERCEL_ENV=production`): `runtimeConfig.public.swellPreview` is `false`; `useProductApi()` calls swell-js directly, only published products are returned.
- Every other environment: `swellPreview` is `true`; `useProductApi()` hits `/api/products` and `/api/products/:slug`, which use the secret key server-side to return inactive (draft) and published products. Drafts are normalized with `preview_only: true`.
- Preview safety: `AddToCart` is disabled in non-production and `cartStore.addCartItem` refuses `preview_only` items (`cart.unavailable` notification) and strips the flag before calling Swell. The server routes 404 when `swellPreview` is not `true`. `SWELL_SECRET_KEY` must stay out of `runtimeConfig.public`.
- Always fetch products through `useProductApi()`, not `$swell.products` directly, so preview mode keeps working.
- Image sizing: use `withSwellImageWidth(url, width)` to request resized Swell images.

## Prismic (content)

- Repository endpoint `labete`; client via `useNuxtApp().$prismic.client`.
- Language codes are lowercase `${locale}-ca` (`fr-ca`, `en-ca`); linked documents are re-fetched with `getByID(id, { lang: '*' })`.
- Page data pattern: `useAsyncData(key, async () => { try { … } catch { console.error(…); return null } })`, then `useHead(computed(…))` from the linked `seo` document using `asText`.
- Custom types in use: `home`, `products`, `about`, `blog_post`, `brandpage`, `contact`, `creations`, `eventpage`, `events`, `glossarycard`, `videos_page`, `page` (by UID), `settings`, `newslettermodal`, `message_modal`.

## Testing

- Vitest with `happy-dom` and plain `@vitejs/plugin-vue` (`vitest.config.ts`), **not** the Nuxt test environment: Nuxt auto-imports (`useNuxtApp`, `useI18n`, `useRuntimeConfig`, `usePriceFormat`, …) must be stubbed with `vi.stubGlobal`; `~`/`@` alias to the repo root.
- Stores: `setActivePinia(createPinia())` in `beforeEach`, mock `$swell` via a stubbed `useNuxtApp`.
- Components: render with `createSSRApp` + `renderToString`, stubbing child components (`AddToCart`, `ClientOnly`) and `$t`/`$i18n`.
- Tests live in `tests/{components,composables,server,stores,utils}` mirroring the source tree.

## Conventions

- Code style: 2-space indent, single quotes, no semicolons in TS/Vue.
- New logic in TypeScript and `<script setup>` where practical; match the file's existing style when editing.
- User-facing text goes through `$t()` with entries in both locale files; Prismic-authored copy stays in Prismic.
- Format prices with `usePriceFormat()`, never by string concatenation.
- SCSS: add partials under `assets/styles/modules` or `specific` and import them in `application.scss`; Sass `@import` deprecation warnings from Bootstrap are silenced intentionally in `nuxt.config.ts`.
- Google Analytics scripts load only when `VERCEL_ENV` is `production`.

## Git workflow

- Feature branches start from `staging`: `git switch --create <feature-name> staging`.
- PRs target `staging`; `staging` is promoted to `master` by PR after validation. Never open feature PRs against `master`.
- `docs/` and `.claude/` are gitignored; local planning notes live in `docs/superpowers/{plans,specs}` and `.claude/project-documentation.html`.
