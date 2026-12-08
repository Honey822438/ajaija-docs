import { useEffect, useState, type FormEvent } from 'react'
import { listShares, shareDoc, unshareDoc, type Share } from '../lib/docs'
import Avatar from './Avatar'
import Icon from './Icon'

// Modal, only rendered for the owner. The database (RLS) also blocks non-owners from sharing.
type Props = { docId: string; ownerEmail: string; onClose: () => void }

export default function ShareDialog({ docId, ownerEmail, onClose }: Props) {
  const [shares, setShares] = useState<Share[]>([])
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [busy, setBusy] = useState(false)

  const refresh = () => listShares(docId).then(setShares).catch((e) => setError(e.message))

  useEffect(() => {
    refresh()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [docId])

  async function handleShare(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    setSuccess('')
    try {
      await shareDoc(docId, email)
      setSuccess(`Shared with ${email.trim()}`)
      setEmail('')
      await refresh()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  async function handleRemove(userId: string) {
    setSuccess('')
    try {
      await unshareDoc(docId, userId)
      await refresh()
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal card" role="dialog" aria-label="Share document" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3><Icon name="share" /> Share document</h3>
          <button className="btn ghost icon-only" title="Close" onClick={onClose}><Icon name="close" /></button>
        </div>

        <form onSubmit={handleShare} className="row">
          <input type="email" autoFocus placeholder="Add people by email, e.g. bob@ajaia-demo.test"
            value={email} onChange={(e) => setEmail(e.target.value)} />
          <button className="btn primary" disabled={busy || !email.trim()}>{busy ? 'Sharing…' : 'Share'}</button>
        </form>
        {error && <p className="error">{error}</p>}
        {success && <p className="success">{success}</p>}

        <h4>People with access</h4>
        <ul className="people">
          <li>
            <Avatar email={ownerEmail} />
            <span className="person">{ownerEmail}<small>you</small></span>
            <span className="role">Owner</span>
          </li>
          {shares.map((s) => (
            <li key={s.user_id}>
              <Avatar email={s.email} />
              <span className="person">{s.email}</span>
              <span className="role">Editor</span>
              <button className="btn ghost small danger" onClick={() => handleRemove(s.user_id)}>Remove</button>
            </li>
          ))}
        </ul>
        <p className="muted foot"><Icon name="lock" size={14} /> Only people listed here can open this document.</p>
      </div>
    </div>
  )
}
