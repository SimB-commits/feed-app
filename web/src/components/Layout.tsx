import { Page } from '@shopify/polaris'
import { useLocation } from 'react-router-dom'
export function Layout({ title, children }:{title:string, children:React.ReactNode}) {
  useLocation()
  return <Page title={title}>{children}</Page>
}