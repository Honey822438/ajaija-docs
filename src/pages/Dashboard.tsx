import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import UploadButton from '../components/UploadButton'
import { createDoc, listDocs, renameDoc, validateTitle, type DocSummary } from '../lib/docs'

export default function Dashboard({ email }: { email: string }) {
  const navigate = useNavigate()
  const [mine, setMine] = useState<DocSummary[]>([])
  const [shared, setShared] = useState<DocSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function load() {
    try {
      const docs = await listDocs()
      setMine(docs.mine)
      setShared(docs.shared)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function handleNew() {
    try {
      const id = await createDoc()
      navigate(`/doc/${id}`)
    } catch (e) {
      setError((e as Error).message)
    }
  }

  async function handleRename(doc: DocSummary) {
    const title = window.prompt('New title', doc.title)
    if (title === null) return // cancelled
    const problem = validateTitle(title)
    if (problem) return setError(problem)
    try {
      await renameDoc(doc.id, title)
      setError('')
      load()
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <div className="page">
      <header className="topbar">
        <h1>Ajaia Docs</h1>
        <span>{email}</span>
        <button onClick={() => supabase.auth.signOut()}>Log out</button>
      </header>

      <div className="actions">
        <button onClick={handleNew}>+ New document</button>
        <UploadButton />
      </div>
      {error && <p className="error">{error}</p>}
      {loading ? (
        <p>Loading documents…</p>
      ) : (
        <>
          <h2>My documents</h2>
          <DocList docs={mine} onOpen={(id) => navigate(`/doc/${id}`)} onRename={handleRename} />
          <h2>Shared with me</h2>
          <DocList docs={shared} onOpen={(id) => navigate(`/doc/${id}`)} showOwner />
        </>
      )}
    </div>
  )
}

type DocListProps = {
  docs: DocSummary[]
  onOpen: (id: string) => void
  onRename?: (doc: DocSummary) => void
  showOwner?: boolean
}

function DocList({ docs, onOpen, onRename, showOwner }: DocListProps) {
  if (docs.length === 0) return <p className="muted">Nothing here yet.</p>
  return (
    <ul className="doclist">
      {docs.map((d) => (
        <li key={d.id}>
          <button className="link" onClick={() => onOpen(d.id)}>{d.title}</button>
          <span className="muted">
            {showOwner && `by ${d.owner?.email ?? 'unknown'} · `}
            updated {new Date(d.updated_at).toLocaleString()}
          </span>
          {onRename && <button onClick={() => onRename(d)}>Rename</button>}
        </li>
      ))}
    </ul>
  )
}
