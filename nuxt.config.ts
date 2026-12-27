import { fileURLToPath } from 'node:url'

// unhead's link types omit the legacy `apple-touch-icon-precomposed` rel
const precomposedIcon = 'apple-touch-icon-precomposed' as string as 'apple-touch-icon'

export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',

  ssr: true,

  css: ['@/assets/styles/application.scss'],

  app: {
    head: {
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      ],
      link: [
        { rel: precomposedIcon, sizes: '57x57',   href: '/apple-touch-icon-57x57.png' },
        { rel: precomposedIcon, sizes: '114x114', href: '/apple-touch-icon-114x114.png' },
        { rel: precomposedIcon, sizes: '72x72',   href: '/apple-touch-icon-72x72.png' },
        { rel: precomposedIcon, sizes: '144x144', href: '/apple-touch-icon-144x144.png' },
        { rel: precomposedIcon, sizes: '60x60',   href: '/apple-touch-icon-60x60.png' },
        { rel: precomposedIcon, sizes: '120x120', href: '/apple-touch-icon-120x120.png' },
        { rel: precomposedIcon, sizes: '76x76',   href: '/apple-touch-icon-76x76.png' },
        { rel: precomposedIcon, sizes: '152x152', href: '/apple-touch-icon-152x152.png' },
        { rel: 'icon', type: 'image/png', href: '/favicon-196x196.png', sizes: '196x196' },
        { rel: 'icon', type: 'image/png', href: '/favicon-96x96.png',   sizes: '96x96' },
        { rel: 'icon', type: 'image/png', href: '/favicon-32x32.png',   sizes: '32x32' },
        { rel: 'icon', type: 'image/png', href: '/favicon-16x16.png',   sizes: '16x16' },
        { rel: 'icon', type: 'image/png', href: '/favicon-128.png',     sizes: '128x128' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=PT+Serif&family=Assistant:wght@400;600;700&display=swap' },
        { rel: 'stylesheet', href: '/font-awesome/css/all.min.css' },
      ],
      script: [
        ...(process.env.VERCEL_ENV?.toLowerCase() === 'production' ? [
          { src: 'https://www.googletagmanager.com/gtag/js?id=G-TBQWHYP39H', async: true },
          { src: '/ga.js', async: true },
        ] : []),
      ],
    },
  },

  modules: [
    '@nuxtjs/prismic',
    '@nuxtjs/i18n',
    '@pinia/nuxt',
  ],

  plugins: [
    '~/plugins/01.swell.ts',
    '~/plugins/02.init.server.ts',
  ],

  hooks: {
    // The static page for server errors goes before Nuxt's handler, which still answers everything else.
    // Setting `nitro.errorHandler` instead would remove Nuxt's.
    'nitro:config'(nitroConfig) {
      nitroConfig.errorHandler = [
        fileURLToPath(new URL('./server/error/handler', import.meta.url)),
        ...[nitroConfig.errorHandler ?? []].flat(),
      ]
    },
  },

  prismic: {
    endpoint: 'labete',
    preview: false,
    toolbar: false,
  },

  i18n: {
    // Resolve `langDir` from the project root instead of the default `i18n/`
    restructureDir: '.',
    // Canonical and hreflang links always point to production, also on previews
    baseUrl: 'https://www.la-bete.com',
    customRoutes: 'page',
    compilation: {
      strictMessage: false,
    },
    locales: [
      { name: 'English',  code: 'en', language: 'en-CA', file: 'en.ts' },
      { name: 'Francais', code: 'fr', language: 'fr-CA', file: 'fr.ts' },
    ],
    langDir: 'locales/',
    defaultLocale: 'fr',
    detectBrowserLanguage: false,
  },

  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          // Bootstrap 5.x uses legacy Sass syntax that Dart Sass warns about.
          // Suppress warnings from third-party code we cannot change.
          // See: https://getbootstrap.com/docs/5.3/getting-started/vite/#sass
          silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'if-function'],
        },
      },
    },
  },

  nitro: {
    preset: 'vercel',
    externals: {
      inline: ['unhead'],
    },
  },

  runtimeConfig: {
    swellSecretKey: process.env.SWELL_SECRET_KEY,
    public: {
      swellPublicKey: process.env.SWELL_PUBLIC_KEY,
      swellStoreId:   process.env.SWELL_STORE_ID,
      swellPreview:   process.env.VERCEL_ENV?.toLowerCase() !== 'production',
    },
  },
})
