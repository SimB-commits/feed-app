import { Card, Page, TextField, Checkbox, Button, InlineStack } from '@shopify/polaris'
import { useEffect, useState } from 'react'
import { getJSON, postJSON } from '../api'

export default function Settings() {
  const [shop, setShop] = useState('demo.myshopify.com')
  const [excludeOOS, setExcludeOOS] = useState(true)
  const [locationId, setLocationId] = useState('')

  useEffect(()=>{ (async ()=>{
    try {
      const { excludeOOS } = await getJSON(`/config?shop=${shop}`)
      setExcludeOOS(!!excludeOOS)
    } catch {}
  })() },[shop])

  return (
    <Page title="Inställningar">
      <Card>
        <InlineStack gap="400" align="start">
          <TextField label="Shop domain" value={shop} onChange={setShop}/>
          <Checkbox label="Exkludera slut i lager" checked={excludeOOS} onChange={setExcludeOOS}/>
          <TextField label="Location ID" value={locationId} onChange={setLocationId}/>
          <Button onClick={async ()=>{
            await postJSON(`/auth/install?shop=${shop}`)
            alert('Shop registrerad (stub).')
          }}>Registrera Shop (stub)</Button>
          <Button onClick={async ()=>{
            await postJSON(`/config?shop=${shop}`, { excludeOOS, locationId })
            alert('Sparat.')
          }}>Spara</Button>
          <Button onClick={async ()=>{
            const r = await postJSON(`/cache/rebuild?shop=${shop}`)
            alert(r.info || 'OK')
          }}>Bygg om cache</Button>
        </InlineStack>
      </Card>
    </Page>
  )
}