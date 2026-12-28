// The page for server errors: plain HTML in both languages, so it works when Swell, Prismic or Vue rendering
// is down. Only the status number varies: never add the error's message, URL or stack.
// The CSS values are copies from `assets/styles/config/_settings.scss`: change them there and here.

const languages = [
  {
    lang: 'fr-CA',
    heading: 'h1',
    title: 'Une erreur est survenue',
    text: 'Le problème vient de notre côté, pas du vôtre. Réessayez dans quelques minutes.',
    home: 'Retour à l’accueil',
    href: '/',
  },
  {
    lang: 'en-CA',
    heading: 'h2',
    title: 'Something went wrong',
    text: 'The problem is on our side, not yours. Please try again in a few minutes.',
    home: 'Back to home',
    href: '/en',
  },
]

const blocks = languages.map(({ lang, heading, title, text, home, href }) => `<div lang="${lang}">
<${heading} class="title">${title}</${heading}>
<p>${text}</p>
<a href="${href}">${home}</a>
</div>`).join('\n<hr>\n')

const styles = `
*, ::before, ::after { box-sizing: border-box }
body { margin: 0; background: #fff; color: #343434; font-family: 'Assistant', system-ui, sans-serif; line-height: 1 }
.container { max-width: 1320px; margin: 0 auto; padding: 0 12px }
header { padding: 16px 0 }
header img { display: block; width: 145px; height: auto }
main { padding: 24px 0 40px; background: #f4f2ef }
.layout { display: grid; grid-template-columns: minmax(0, 1fr); align-items: center; gap: 24px }
.photo { display: block; width: 100%; height: auto; aspect-ratio: 12 / 5; object-fit: cover; object-position: 50% 32%; border-radius: 10px }
.status, .title { font-family: 'PT Serif', Georgia, serif; font-weight: 400 }
.status { margin: 0; color: #806516; font-size: 72px; line-height: 1 }
.title { margin: 12px 0 0; font-size: 32px; line-height: 1.2 }
p { max-width: 440px; margin: 16px 0 0; color: #494949; font-size: 16px; line-height: 1.7 }
a { display: flex; justify-content: center; align-items: center; min-height: 50px; margin-top: 24px; padding: 10px 24px; background: #343434; color: #fff; border-radius: 3px; box-shadow: 0 1px 2px rgba(0, 0, 0, .2); font-size: 14px; font-weight: 700; text-decoration: none; transition: color 250ms }
a:hover { color: #bb9842 }
a:focus-visible { outline: 2px solid #806516; outline-offset: 2px }
hr { max-width: 440px; margin: 24px 0; border: 0; border-top: 1px solid rgba(187, 152, 66, .5) }
@media (min-width: 576px) { .container { max-width: 540px } }
@media (min-width: 768px) {
  .container { max-width: 720px }
  header img { margin: 0 auto }
  main { padding: 48px 0 }
  .layout { grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); gap: 32px }
  .photo { aspect-ratio: 1 }
  a { display: inline-flex }
}
@media (min-width: 992px) {
  .container { max-width: 960px }
  header img { margin: 0 }
  main { padding: 70px 0 }
  .layout { grid-template-columns: minmax(0, 444px) minmax(0, 1fr); gap: 54px }
  .status { font-size: 126px }
  .title { font-size: 48px }
}
@media (min-width: 1200px) { .container { max-width: 1140px } }
@media (min-width: 1400px) { .container { max-width: 1320px } }
`

export function renderErrorPage(status: number): string {
  return `<!DOCTYPE html>
<html lang="fr-CA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Erreur / Error | La Bête</title>
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="196x196" href="/favicon-196x196.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=PT+Serif&family=Assistant:wght@400;700&display=swap">
<style>${styles}</style>
</head>
<body>
<header><div class="container"><img src="/error/logo.svg" alt="La Bête" width="377" height="228"></div></header>
<main>
<div class="container layout">
<img class="photo" src="/error/bracelet.jpg" alt="" width="673" height="673">
<div>
<p class="status">${status}</p>
${blocks}
</div>
</div>
</main>
</body>
</html>
`
}
