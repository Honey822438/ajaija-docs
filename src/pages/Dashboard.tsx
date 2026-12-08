import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createDoc, listDocs, renameDoc, validateTitle, type DocSummary } from '../lib/docs'
import { timeAgo } from '../lib/timeAgo'
import Header from '../components/Header'
import UploadButton from '../components/UploadButton'
import Avatar from '../components/Avatar'
import Icon from '../components/Icon'

export default function Dashboard({ email }: { email: string }) {
  const navigate = useNavigate()
  const [mine, setMine] = useState<DocSummary[]>([])
  const [shared, setShared] = useState<DocSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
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
    setCreating(true)
    try {
      const id = await createDoc()
      navigate(`/doc/${id}`)
    } catch (e) {
      setError((e as Error).message)
      setCreating(false)
    }
  }

  async function handleRename(doc: DocSummary) {
    const title = window.prompt('Rename document', doc.title)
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

  const open = (id: string) => navigate(`/doc/${id}`)

  return (
    <>
      <Header email={email} />
      <main className="page">
        <section className="hero-row">
          <div>
            <h1>Documents</h1>
            <p className="muted">Create, import, and share your work.</p>
          </div>
          <div className="actions">
            <UploadButton onError={setError} />
            <button className="btn primary" onClick={handleNew} disabled={creating}>
              <Icon name="plus" /> {creating ? 'Creating…' : 'New document'}
            </button>
          </div>
        </section>
        <p className="muted upload-hint">Import supports: .txt, .md (max 1 MB)</p>

        {error && <p className="error" onClick={() => setError('')}>{error}</p>}

        <Section title="My documents" count={mine.length} loading={loading}
          empty={{ icon: 'doc', text: 'No documents yet. Create one or import a file to get started.' }}>
          {mine.map((d) => <DocCard key={d.id} doc={d} onOpen={open} onRename={handleRename} />)}
        </Section>

        <Section title="Shared with me" count={shared.length} loading={loading}
          empty={{ icon: 'users', text: 'When someone shares a document with you, it shows up here.' }}>
          {shared.map((d) => <DocCard key={d.id} doc={d} onOpen={open} shared />)}
        </Section>
      </main>
    </>
  )
}

type SectionProps = {
  title: string
  count: number
  loading: boolean
  empty: { icon: 'doc' | 'users'; text: string }
  children: React.ReactNode
}

function Section({ title, count, loading, empty, children }: SectionProps) {
  return (
    <section className="section">
      <h2>{title} {!loading && <span className="count">{count}</span>}</h2>
      {loading ? (
        <div className="grid">{[1, 2, 3].map((i) => <div key={i} className="card doc-card skeleton" />)}</div>
      ) : count === 0 ? (
        <div className="empty"><Icon name={empty.icon} size={28} /><p>{empty.text}</p></div>
      ) : (
        <div className="grid">{children}</div>
      )}
    </section>
  )
}

type DocCardProps = {
  doc: DocSummary
  onOpen: (id: string) => void
  onRename?: (doc: DocSummary) => void
  shared?: boolean
}

function DocCard({ doc, onOpen, onRename, shared }: DocCardProps) {
  return (
    <div className="card doc-card" role="button" tabIndex={0}
      onClick={() => onOpen(doc.id)} onKeyDown={(e) => e.key === 'Enter' && onOpen(doc.id)}>
      <div className="doc-thumb"><span /><span /><span /><span /></div>
      <div className="doc-info">
        <h3 title={doc.title}>{doc.title}</h3>
        <div className="doc-meta">
          {shared && doc.owner && <Avatar email={doc.owner.email} size={20} />}
          <span>{shared ? `${doc.owner?.email ?? 'unknown'} · ` : ''}Edited {timeAgo(doc.updated_at)}</span>
        </div>
      </div>
      {onRename && (
        <button className="btn ghost icon-only rename" title="Rename"
          onClick={(e) => { e.stopPropagation(); onRename(doc) }}>
          <Icon name="edit" size={16} />
        </button>
      )}
    </div>
  )
}
