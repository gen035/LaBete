// `aria-current` value of a menu link: 'page' on its own page, 'true' on the pages below it
// (`products` on `products-category` and `products-product-slug`, `blog` on `blog-slug`).
// The router only marks nested routes, and these are siblings.
export function useNavCurrent() {
  const route = useRoute()
  const routeBaseName = useRouteBaseName()

  return (name: string): 'page' | 'true' | undefined => {
    const current = routeBaseName(route)
    if (current === name) return 'page'
    return typeof current === 'string' && current.startsWith(`${name}-`) ? 'true' : undefined
  }
}
