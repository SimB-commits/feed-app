export type CachedItem = {
  productId: string
  variantId: string
  title: string
  handle: string
  vendor?: string
  sku?: string
  barcode?: string
  price?: number
  compareAtPrice?: number
  inventoryQty?: number
  image?: string
  tags?: string
}
export const mem = { lastFeedAt: 0 }