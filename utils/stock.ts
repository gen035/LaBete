type Stocked = {
  stock_level?: number | null
  stock_status?: string | null
}

// A numeric level decides; Swell's status only counts for a product without one
export function isInStock({ stock_level, stock_status }: Stocked): boolean {
  return stock_level == null ? stock_status === 'in_stock' : stock_level > 0
}
