import { prisma } from '../db/client'
import { applyRules } from '../rules'
import { priceSEK, availability } from './common'

export async function buildGoogleTSV(shopId: string, shopDomain: string) {
  const vars = await prisma.variantCache.findMany({ where: { shopId }, include: { } })
  const header = [
    'id','title','description','link','image_link','availability','price','brand','gtin','mpn','condition','custom_label_0'
  ].join('\t')
  const rows: string[] = [header]
  let excluded = 0, warnings = 0
  for (const v of vars) {
    const product = await prisma.productCache.findFirst({ where: { shopId, productId: v.productId } })
    if (!product) { excluded++; continue }
    const res = applyRules({ inventoryQty: v.inventoryQty ?? 0, tags: product.tags ?? '' })
    if (res.exclude) { excluded++; continue }
    const id = v.variantId
    const title = product.title
    const description = ''
    const link = `https://${shopDomain}/products/${product.handle}`
    const image_link = v.image || product.image || ''
    const avail = availability(v.inventoryQty ?? 0)
    const price = priceSEK(Number(v.price ?? 0))
    const brand = product.vendor ?? ''
    const gtin = v.barcode ?? ''
    const mpn = v.sku ?? ''
    const condition = 'new'
    const custom_label_0 = res.labels['custom_label_0'] ?? ''
    rows.push([id,title,description,link,image_link,avail,price,brand,gtin,mpn,condition,custom_label_0].join('\t'))
    if (!brand || !gtin) warnings++
  }
  return { tsv: rows.join('\n'), excluded, warnings, count: rows.length - 1 }
}