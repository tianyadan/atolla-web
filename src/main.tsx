import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import Root from './Root'
import { I18nProvider } from './i18n/I18nProvider'
import { isDocsPath, scrollToHash } from './router'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <Root />
    </I18nProvider>
  </StrictMode>,
)

// 直达官网锚点时，HTML 解析完成时 React 可能还没提交目标区块。
if (!isDocsPath(window.location.pathname) && window.location.hash) {
  scrollToHash(window.location.hash)
}
