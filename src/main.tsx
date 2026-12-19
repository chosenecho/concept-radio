import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { allTerms } from './data'

const App = lazy(() => import.meta.env.MODE === 'reader' ? import('./app/Reader.tsx') : import('./app/App.tsx'))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {allTerms.length ? (
      <Suspense fallback={null}><App /></Suspense>
    ) : (
      <main style={{ padding: '3rem', textAlign: 'center' }}>
        <h1>概念电台</h1>
        <p>暂无节目</p>
      </main>
    )}
  </StrictMode>,
)
