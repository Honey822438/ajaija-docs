import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

const root = createRoot(document.getElementById('root')!)

// If env vars are missing (e.g. not set in Vercel), show a message instead of a blank page.
if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
  root.render(
    <p style={{ padding: 24 }}>
      Configuration error: VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are not set. Add them in Vercel →
      Settings → Environment Variables, then redeploy.
    </p>,
  )
} else {
  import('./App.tsx').then(({ default: App }) =>
    root.render(
      <StrictMode>
        <App />
      </StrictMode>,
    ),
  )
}
