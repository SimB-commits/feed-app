export function priceSEK(n?: number) {
  if (n == null) return ''
  return `${n.toFixed(2)} SEK`
}
export function availability(qty?: number) {
  return qty && qty > 0 ? 'in stock' : 'out of stock'
}