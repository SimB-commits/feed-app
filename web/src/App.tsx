import { Tabs } from '@shopify/polaris'
import { useState } from 'react'
import Settings from './pages/Settings'
import Feed from './pages/Feed'
import Runs from './pages/Runs'

export default function App() {
  const [sel, setSel] = useState(0)
  const tabs = [
    { id:'settings', content:'Inställningar', panelID:'p1' },
    { id:'feed', content:'Feed', panelID:'p2' },
    { id:'runs', content:'Körningar', panelID:'p3' },
  ]
  return (
    <div style={{padding:16}}>
      <Tabs tabs={tabs} selected={sel} onSelect={setSel} />
      <div style={{marginTop:16}}>
        {sel===0 && <Settings/>}
        {sel===1 && <Feed/>}
        {sel===2 && <Runs/>}
      </div>
    </div>
  )
}