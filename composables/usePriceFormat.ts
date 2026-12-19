const formatters = new Map<string, Intl.NumberFormat>()

// Locale-aware price, e.g. "30 $" (fr-CA) / "$30" (en-CA); cents only when the amount has them ("29,50 $").
export function usePriceFormat() {
  const { localeProperties } = useI18n()

  return (amount: number, currency = 'CAD'): string => {
    const language = localeProperties.value.language
    const key = `${language}|${currency}`
    let formatter = formatters.get(key)
    if (!formatter) {
      formatter = new Intl.NumberFormat(language, { style: 'currency', currency, trailingZeroDisplay: 'stripIfInteger' })
      formatters.set(key, formatter)
    }
    return formatter.format(amount)
  }
}
