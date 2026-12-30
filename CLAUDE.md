# CLAUDE.md

La Bête: bilingual (fr-CA default, en-CA) server-rendered storefront for handmade jewellery and leather goods. Nuxt 4 + Vue 3 SSR, product/cart data from **Swell**, editorial content from **Prismic**, deployed on **Vercel**.

## Environment

- **Node 22 is required** (`.nvmrc` = 22, `engines` = `>=22.22.3 <23`). Run `nvm use` first; under Node 18 Vite/rolldown crash with `node:util does not provide an export named 'styleText'`.
- Package manager: **yarn** (`yarn.lock`, `vercel.json` uses `yarn install` / `yarn typecheck && yarn build`, so a type error blocks the deployment). Do not add `package-lock.json`.
- `.env` (gitignored) must provide `SWELL_STORE_ID`, `SWELL_PUBLIC_KEY`, `SWELL_SECRET_KEY`. `VERCEL_ENV` controls production vs preview behaviour (see Swell below). Never print or commit secrets.

## Commands

| Task | Command |
| --- | --- |
| Dev server (http://localhost:3000) | `yarn dev` |
| Production build | `yarn build` |
| Preview build | `yarn preview` |
| Tests (watch) | `yarn test` |
| Tests (single run) | `yarn vitest run` / `yarn vitest run tests/stores/cart.test.ts` |
| SCSS lint (naming, colours, breakpoints, transitions) | `yarn lint:sass` |
| Regenerate `.nuxt` types | `yarn postinstall` (`nuxt prepare`) |
| Type check (strict, `.ts` and `.vue`) | `yarn typecheck` |

No ESLint script is defined.

## Layout

- `pages/` – routes. Each page calls `defineI18nRoute({ paths: { fr, en } })` (i18n `customRoutes: 'page'`), e.g. `/produits/produit/[slug]` ↔ `/products/product/[slug]`. Add both paths for every new page. `app.vue` sets `<html lang>`, the canonical link and the hreflang links from these paths (`error.vue` sets the language itself); don't set them in a page.
- `components/` – auto-imported Vue components, all `<script setup lang="ts">`.
- `stores/` – Pinia stores (`main`, `cart`, `product`). The `store/` dir is an empty Nuxt 2 leftover.
- `composables/` – `useProductApi` (Swell product source switch), `usePriceFormat` (locale-aware CAD formatting), `useNavCurrent` (`aria-current` of menu links, by section), `usePressKit` (press downloads of the Prismic `contact` document, for the footer), `useUniquePieces` (ids of products tagged `unique`, for the cart badge).
- `utils/` – `productSeo.ts` (meta/JSON-LD), `swellImage.ts` (`withSwellImageWidth`), `eventDates.ts` (Montreal calendar days), `contactChannel.ts`, `focus.ts`, `cartTotals.ts` (cart totals and free shipping state).
- `types/` – shared types. `prismic.ts`: one `…Data` / `…Document` pair per Prismic custom type, written by hand and wired into `$prismic.client`; update it when a model changes in Prismic, the compiler cannot notice. Pass the type for linked documents: `getByID<SeoDocument>(id, { lang: '*' })`. `swell.ts`: `Product`, `ProductListResponse`, `Category`, `Cart`, `CartItem`. `v-lazy-image.d.ts`: that package ships no types.
- `server/api/products/` + `server/utils/swellBackend.ts` – preview-only Swell Backend API proxy.
- `server/error/` – static bilingual page for server errors: `handler.ts` (added before Nuxt's error handler in `nuxt.config.ts`, production builds only, 5xx HTML requests; also makes 5xx JSON uncacheable) and `page.ts` (self-contained HTML; its copy and colours repeat `locales/` and `_settings.scss`, so change them together). Its images are in `public/error/`. `plugins/error-page.server.ts` fails the render of `error.vue` when it, or the layout around it, throws, so a 404 that crashes gets this page too instead of a blank one.
- `plugins/` – `01.swell.ts` (init swell-js, re-init on locale switch, provides `$swell`), `02.init.server.ts` (loads Swell categories + Prismic `settings`/`newslettermodal`/`message_modal` into the main store). No Bootstrap JS is loaded: the cart drawer, modals, mobile menu and previous-events year filter are handled by the components themselves, so `data-bs-*` attributes do nothing.
- Cart drawer: `components/Cart.vue` + `CartLine.vue`, a native `<dialog class="cart">` opened with `showModal()` from `cartStore` state. A modal dialog hides everything outside it, so messages shown while it is open must render inside it: `Cart.vue` has its own `<Notification in-cart />`.
- Cart amounts come from `cartTotals()`: subtotal `sub_total`, total `sub_total - discount_total`, never `grand_total` (includes taxes and shipping after a visit to checkout). `FREE_SHIPPING_THRESHOLD` (200) mirrors the Swell shipping rule for Canada; change both together.
- `locales/fr.ts`, `locales/en.ts` – UI strings; a key missing from either file is a type error.
- `assets/styles/` – SCSS entry `application.scss`, in this order:
  - Bootstrap `functions`, then `config/_settings.scss`, then only the Bootstrap partials the templates use (utilities, root, reboot, type, containers, grid, alert, progress, close, transitions, helpers). Using a new Bootstrap component means adding its partial there first.
  - `config/_settings.scss` holds every shared value: colours (brand gold `$gold: #bb9842`, `$color-alert`, `$overlay-bg`, …), fonts (`$font-sans`, `$font-serif`), font sizes (`$text-xs` … `$text-3xl`), `$radius`/`$radius-pill`, durations (`$duration-fast|base|slow`), z-index layers (`$z-*`), and the Bootstrap configuration (`$primary: $gold`, `$border-radius: $radius`, `$headings-font-family: $font-serif`). Because it loads before Bootstrap's variables, any name Bootstrap also defines (`$font-size-base`, `$transition-base`, `$red`, …) reconfigures Bootstrap: avoid those names unless that is the intent.
  - `base/`, then `modules/` (shared blocks `_dialog.scss`, `_price.scss` and `_pill.scss` first, then one partial per component; the cart drawer is `_cart.scss` and `_cart_line.scss`), then `specific/` (one partial per page).
  - Fonts (Assistant 400/600/700, PT Serif) load from Google Fonts via `<link>` tags in `nuxt.config.ts`, not a CSS `@import`.
- `public/` – static assets served at `/` (favicons, Font Awesome, `ga.js`, placeholders).
- Legacy / ignore: `static/`, `dist/`, `modules/` (empty), `.output/`, `yarn-error.log`.

## Swell (commerce)

- Production (`VERCEL_ENV=production`): `runtimeConfig.public.swellPreview` is `false`; `useProductApi()` calls swell-js directly, only published products are returned.
- Every other environment: `swellPreview` is `true`; `useProductApi()` hits `/api/products` and `/api/products/:slug`, which use the secret key server-side to return inactive (draft) and published products. Drafts are normalized with `preview_only: true`.
- Preview safety: `AddToCart` is disabled in non-production and `cartStore.addCartItem` refuses `preview_only` items (`cart.unavailable` notification) and strips the flag before calling Swell. The server routes 404 when `swellPreview` is not `true`. `SWELL_SECRET_KEY` must stay out of `runtimeConfig.public`.
- Always fetch products through `useProductApi()`, not `$swell.products` directly, so preview mode keeps working.
- Image sizing: use `withSwellImageWidth(url, width)` to request resized Swell images.

## Prismic (content)

- Repository endpoint `labete`; client via `useNuxtApp().$prismic.client`.
- Language codes are lowercase `${locale}-ca` (`fr-ca`, `en-ca`); linked documents are re-fetched with `getByID(id, { lang: '*' })`.
- Page data pattern: ``useAsyncData(`page-${locale.value}`, async () => { try { … } catch { console.error(…); return null } })``, then `useHead(computed(…))` from the linked `seo` document using `asText`. The key must include the locale (and any route param the handler reads): with a fixed key, switching language reuses the other language's cached data. Use a plain string, not a getter: a language switch always remounts the page, and a getter key makes the outgoing page refetch too (double requests, old-language content shown under the new URL).
- Derive render data from `useAsyncData` results with `computed`, not `watch`: watchers don't run during SSR, so the server would render empty state and hydration would mismatch.
- Custom types in use: `home`, `products`, `about`, `blog_post`, `brandpage`, `contact`, `creations`, `eventpage`, `events`, `glossarycard`, `videos_page`, `page` (by UID), `settings`, `newslettermodal`, `message_modal`.

## Testing

- Vitest with `happy-dom` and plain `@vitejs/plugin-vue` (`vitest.config.ts`), **not** the Nuxt test environment: Nuxt auto-imports (`useNuxtApp`, `useI18n`, `useRuntimeConfig`, `usePriceFormat`, …) must be stubbed with `vi.stubGlobal`; `~`/`@` alias to the repo root.
- Stores: `setActivePinia(createPinia())` in `beforeEach`, mock `$swell` via a stubbed `useNuxtApp`.
- Components: render with `createSSRApp` + `renderToString`, stubbing child components (`AddToCart`, `ClientOnly`) and `$t`/`$i18n`.
- Tests live in `tests/{components,composables,server,stores,utils}` mirroring the source tree.
- `vitest.config.ts` aliases `assets`, because the Vue compiler turns a template's `~/assets/…` into an `assets/…` import.

## Conventions

- Code style: 2-space indent, single quotes, no semicolons in TS/Vue.
- TypeScript only: `.ts` files and `<script setup lang="ts">` with type-based `defineProps`. No `any`, `@ts-ignore` or `@ts-nocheck`; a cast or `@ts-expect-error` is only for a library's typing fault, named in a comment.
- `CustomButton` must not declare a `click` emit: parents rely on the native event reaching the button.
- User-facing text goes through `$t()` with entries in both locale files; Prismic-authored copy stays in Prismic.
- Format prices with `usePriceFormat()`, never by string concatenation.
- SCSS (enforced by `yarn lint:sass`):
  - BEM class names: one block per component or page, `block__element--modifier` in kebab-case, `is-*` for state set from JS (e.g. `.pill.is-active`). The partial is named after its block (`.product-card` → `modules/_product_card.scss`); page partials go in `specific/`. Add new partials to `application.scss`.
  - Shared helper classes used across components keep their names: `content`, `title-h1`, `title-h2`, `button-simple`. Use the shared blocks instead of new copies: `.dialog` (`__panel`, `__panel--split`, `__close`, `__image`, `__content`) for modals (the cart drawer and the cookie settings are native `<dialog>` elements with their own blocks, `.cart` and `.cookie-preferences`), `.price` (`--sale`, `--sold`, `__original`) for prices, `.pill` (`--light`, `is-active`) for rounded filter links/toggles.
  - The space above the footer is `.footer`'s margin (`modules/_footer.scss`): a page adds none at its end. A page that ends in a full-width band is listed there to remove it.
  - Use tokens from `config/_settings.scss`, never literals: colours only in `config/` (no hex or named colours elsewhere), breakpoints with `@include media-breakpoint-up(sm|md|lg|xl)` (no raw `min-width`/`max-width`), durations with `$duration-*`, stacking with `$z-*`. Transition the properties that change, never `transition: all`.
  - Sass `@import` deprecation warnings from Bootstrap are silenced intentionally in `nuxt.config.ts`.
- Google Analytics loads only when `VERCEL_ENV` is `production` and the visitor has accepted performance cookies (`plugins/analytics.ts`).
- Cookie choices are read and saved through `useCookieConsent()`: performance (Google Analytics), personalisation (`labete_language`), media (YouTube, asked in `VideoCard` when not accepted). A new optional cookie or embed must wait for its category. `labete_newsletter`, `labete_cookie_seen` and `swell-session` are essential.
- Language links call `useLanguagePreference().choose()`; `middleware/language.global.ts` redirects (302) a later visit to that language, on the server only.

## Git workflow

- Feature branches start from `staging`: `git switch --create <feature-name> staging`.
- PRs target `staging`; `staging` is promoted to `master` by PR after validation. Never open feature PRs against `master`.
- `docs/` and `.claude/` are gitignored; local planning notes live in `docs/superpowers/{plans,specs}` and `.claude/project-documentation.html`.
