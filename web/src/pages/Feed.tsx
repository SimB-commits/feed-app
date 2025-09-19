import { Page, Card, Button, Text, DataTable } from '@shopify/polaris'
import { useEffect, useState } from 'react'
import { API_BASE, postJSON } from '../api'

export default function Feed() {
  const [shop] = useState('demo.myshopify.com')
  const [rows, setRows] = useState<string[][]>([])
  const [url, setUrl] = useState('')
  const [warnings, setWarnings] = useState(0)

  async function regenerate() {
    try {
      const r = await postJSON(`/feed/generate?shop=${shop}&channel=google`)
      setUrl(r.url); setWarnings(r.warnings)
      const tsv = await fetch(`${API_BASE}/feed/google.tsv?shop=${shop}`).then(r=>r.text())
      const lines = tsv.split('\n').slice(0, 21).map(l=>l.split('\t'))
      setRows(lines)
    } catch (e:any) {
      alert(e?.message || 'Fel vid regenerering (ev. throttled).')
    }
  }
  useEffect(()=>{ (async ()=>{ try { await regenerate() } catch {} })() },[])

  return (
    <Page title="Google Feed">
      <Card>
        <Button onClick={regenerate}>Regenerera feed</Button>
        {url && <Text as="p">URL: {url}</Text>}
        <Text as="p">Warnings: {warnings}</Text>
        {rows.length>0 && <DataTable
          columnContentTypes={rows[0].map(()=> 'text')}
          headings={rows[0]}
          rows={rows.slice(1)}
        />}
      </Card>
    </Page>
  )
}