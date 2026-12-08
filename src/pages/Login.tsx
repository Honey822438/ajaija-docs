import { useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import Icon from '../components/Icon'

const DEMO_USERS = ['alice', 'bob', 'carol'].map((n) => `${n}@ajaia-demo.test`)
const DEMO_PASSWORD = 'Demo-pass-123'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setLoading(false)
    if (error) setError('Wrong email or password.')
    // On success, App sees the new session and shows the dashboard.
  }

  return (
    <div className="login-screen">
      <section className="login-hero">
        <div className="logo light"><span className="logo-mark"><Icon name="doc" /></span>Ajaia <b>Docs</b></div>
        <h1>Write together.<br />Share in a click.</h1>
        <ul>
          <li>Rich text: headings, lists, bold, italic, underline</li>
          <li>Auto-saves as you type</li>
          <li>Import .txt and .md files</li>
          <li>Share securely with teammates by email</li>
        </ul>
      </section>

      <section className="login-panel">
        <form className="card login-card" onSubmit={handleSubmit}>
          <h2>Welcome back</h2>
          <p className="muted">Log in to your documents</p>
          <label>Email
            <input type="email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label>Password
            <input type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          {error && <p className="error">{error}</p>}
          <button className="btn primary wide" disabled={loading}>{loading ? 'Logging in…' : 'Log in'}</button>

          <div className="demo">
            <span className="muted">Demo accounts (click to fill):</span>
            <div className="chips">
              {DEMO_USERS.map((u) => (
                <button type="button" key={u} className="chip"
                  onClick={() => { setEmail(u); setPassword(DEMO_PASSWORD) }}>
                  {u.split('@')[0]}
                </button>
              ))}
            </div>
          </div>
        </form>
      </section>
    </div>
  )
}
