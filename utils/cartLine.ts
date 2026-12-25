import type { CartItem } from '~/types/swell'

// A product deleted from the shop leaves its cart line behind, with no page to link to
export const isDeletedProduct = (item: CartItem) => !item.product?.slug
