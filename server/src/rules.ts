export type RuleResult = { exclude: boolean; labels: Record<string,string> }
export function applyRules(item: { inventoryQty?: number; tags?: string }): RuleResult {
  const excludeOOS = item.inventoryQty !== undefined && item.inventoryQty <= 0
  const hasSaleTag = (item.tags ?? '').toLowerCase().includes('rea') || false
  const labels: Record<string,string> = {}
  if (hasSaleTag) labels['custom_label_0'] = 'Rea'
  return { exclude: excludeOOS, labels }
}