import '@shopify/polaris/build/esm/styles.css'
import React from 'react'
import ReactDOM from 'react-dom/client'
import { AppProvider, Frame } from '@shopify/polaris'
import App from './App'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <AppProvider i18n={{}}>
    <Frame>
      <App />
    </Frame>
  </AppProvider>
)