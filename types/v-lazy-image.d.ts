// v-lazy-image ships no types. Attributes not listed here fall through to the <img>.
declare module 'v-lazy-image' {
  import type { DefineComponent, SlotsType } from 'vue'

  interface VLazyImageProps {
    src: string
    srcPlaceholder?: string
    srcset?: string
    intersectionOptions?: IntersectionObserverInit
    usePicture?: boolean
    onLoad?: (element: HTMLElement) => void
    onError?: (element: HTMLElement) => void
    onIntersect?: () => void
  }

  const VLazyImage: DefineComponent<
    VLazyImageProps,
    object,
    object,
    Record<never, never>,
    Record<never, never>,
    Record<never, never>,
    Record<never, never>,
    Record<never, never>,
    string,
    object,
    VLazyImageProps,
    object,
    // Rendered only with `usePicture`, before the <img>
    SlotsType<{ default?: () => unknown }>
  >

  export default VLazyImage
}
