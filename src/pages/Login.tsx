import { useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'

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
    <form className="page login" onSubmit={handleSubmit}>
      <h1>Ajaia Docs</h1>
      <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      <button disabled={loading}>{loading ? 'Logging in…' : 'Log in'}</button>
      {error && <p className="error">{error}</p>}
      <p className="hint">Demo: alice@ajaia-demo.test / Demo-pass-123</p>
    </form>
  )
}
