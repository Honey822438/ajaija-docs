import { useEffect, useState, type FormEvent } from 'react'
import { listShares, shareDoc, unshareDoc, type Share } from '../lib/docs'

// Only rendered for the owner. The database (RLS) also blocks non-owners from sharing.
export default function ShareDialog({ docId, onClose }: { docId: string; onClose: () => void }) {
  const [shares, setShares] = useState<Share[]>([])
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const refresh = () => listShares(docId).then(setShares).catch((e) => setError(e.message))
  useEffect(() => {
    refresh()
  }, [docId])

  async function handleShare(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await shareDoc(docId, email)
      setEmail('')
      await refresh()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  async function handleRemove(userId: string) {
    try {
      await unshareDoc(docId, userId)
      await refresh()
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <div className="dialog">
      <div className="topbar">
        <h3>Share document</h3>
        <button onClick={onClose}>Close</button>
      </div>
      <form onSubmit={handleShare} className="row">
        <input type="email" placeholder="bob@ajaia-demo.test" value={email} onChange={(e) => setEmail(e.target.value)} />
        <button disabled={busy}>{busy ? 'Sharing…' : 'Share as editor'}</button>
      </form>
      {error && <p className="error">{error}</p>}
      <h4>People with access</h4>
      {shares.length === 0 ? (
        <p className="muted">Not shared with anyone yet.</p>
      ) : (
        <ul className="doclist">
          {shares.map((s) => (
            <li key={s.user_id}>
              <span>{s.email} (editor)</span>
              <button onClick={() => handleRemove(s.user_id)}>Remove</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
