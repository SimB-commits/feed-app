import { Page, Card, DataTable } from '@shopify/polaris'
import { useEffect, useState } from 'react'
import { getJSON } from '../api'
export default function Runs() {
  const [shop] = useState('demo.myshopify.com')
  const [rows, setRows] = useState<any[][]>([])
  useEffect(()=>{ 
    const t = setInterval(async ()=>{
      const { runs } = await getJSON(`/runs?shop=${shop}`)
      setRows(runs.map((r:any)=> [new Date(r.createdAt).toLocaleString('sv-SE'), r.channel, r.rows, r.excluded, r.warnings, r.url]))
    }, 5000)
    return ()=> clearInterval(t)
  },[])
  return (
    <Page title="Körningar">
      <Card>
        <DataTable
          columnContentTypes={['text','text','numeric','numeric','numeric','text']}
          headings={['Tid','Kanal','Rader','Exkluderade','Varningar','URL']}
          rows={rows}
        />
      </Card>
    </Page>
  )
}