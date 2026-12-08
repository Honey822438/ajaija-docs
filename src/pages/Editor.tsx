import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit' // v3 StarterKit already includes Underline
import Toolbar from '../components/Toolbar'
import ShareDialog from '../components/ShareDialog'
import Avatar from '../components/Avatar'
import Icon from '../components/Icon'
import { Logo } from '../components/Header'
import { downloadMarkdown } from '../lib/exportMarkdown'
import { getDoc, renameDoc, saveContent, validateTitle, type FullDoc } from '../lib/docs'

type SaveStatus = 'saved' | 'saving' | 'error'
const SAVE_DELAY_MS = 1000

export default function Editor({ userId }: { userId: string }) {
  const { id = '' } = useParams()
  const [doc, setDoc] = useState<FullDoc | null>(null)
  const [state, setState] = useState<'loading' | 'ready' | 'no-access' | 'error'>('loading')
  const [status, setStatus] = useState<SaveStatus>('saved')
  const [title, setTitle] = useState('')
  const [titleError, setTitleError] = useState('')
  const [showShare, setShowShare] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  const editor = useEditor({
    extensions: [StarterKit],
    content: '',
    // Debounced auto-save: every keystroke resets a 1 s timer; we save when typing stops.
    onUpdate: ({ editor }) => {
      setStatus('saving')
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(async () => {
        try {
          await saveContent(id, editor.getJSON())
          setStatus('saved')
        } catch {
          setStatus('error')
        }
      }, SAVE_DELAY_MS)
    },
  })

  // Load the document once the editor exists.
  useEffect(() => {
    if (!editor) return
    getDoc(id)
      .then((d) => {
        if (!d) return setState('no-access')
        setDoc(d)
        setTitle(d.title)
        // Load without recording an undo step (otherwise Undo would wipe the doc).
        editor.chain().setMeta('addToHistory', false).setContent(d.content, { emitUpdate: false }).run()
        setState('ready')
      })
      .catch(() => setState('error'))
    return () => window.clearTimeout(timer.current)
  }, [id, editor])

  async function saveTitle() {
    if (!doc || title === doc.title) return
    const problem = validateTitle(title)
    if (problem) return setTitleError(problem)
    try {
      await renameDoc(id, title)
      setDoc({ ...doc, title: title.trim() })
      setTitleError('')
    } catch (e) {
      setTitleError((e as Error).message)
    }
  }

  if (state === 'loading')
    return (
      <div className="center-screen">
        <div className="spinner" />
        <p className="muted">Loading document…</p>
      </div>
    )
  // Same message whether the doc is missing or private, so we never reveal which.
  if (state === 'no-access')
    return (
      <div className="center-screen">
        <div className="card notice">
          <span className="notice-icon"><Icon name="lock" size={28} /></span>
          <h2>Document unavailable</h2>
          <p className="muted">This document doesn't exist or you don't have access to it.</p>
          <Link to="/" className="btn primary">Back to my documents</Link>
        </div>
      </div>
    )
  if (state === 'error' || !doc || !editor)
    return (
      <div className="center-screen">
        <div className="card notice">
          <h2>Something went wrong</h2>
          <p className="muted">We couldn't load this document. Check your connection and try again.</p>
          <Link to="/" className="btn primary">Back to documents</Link>
        </div>
      </div>
    )

  const isOwner = doc.owner_id === userId
  const ownerEmail = doc.owner?.email ?? 'unknown'
  const statusText = { saved: 'Saved', saving: 'Saving…', error: 'Error saving' }[status]

  return (
    <div className="editor-screen">
      <header className="editor-header">
        <Link to="/" className="btn ghost icon-only" title="Back to documents"><Icon name="back" /></Link>
        <Logo />
        <div className="title-wrap">
          <input
            className="title-input"
            aria-label="Document title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={saveTitle}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
            maxLength={200}
          />
          <div className="title-meta">
            <span className={`badge ${isOwner ? '' : 'shared'}`}>
              {isOwner ? 'Owned by you' : <>Shared with you by <b>{ownerEmail}</b></>}
            </span>
            <span className={`save-status ${status}`}><i />{statusText}</span>
          </div>
        </div>
        <button className="btn" title="Download as Markdown (.md)" onClick={() => downloadMarkdown(title, editor.getJSON())}>
          <Icon name="download" /> Export .md
        </button>
        {isOwner ? (
          <button className="btn primary" onClick={() => setShowShare(true)}><Icon name="share" /> Share</button>
        ) : (
          <Avatar email={ownerEmail} />
        )}
      </header>
      {titleError && <p className="error floating">{titleError}</p>}
      {showShare && <ShareDialog docId={id} ownerEmail={ownerEmail} onClose={() => setShowShare(false)} />}

      <div className="toolbar-bar"><Toolbar editor={editor} /></div>
      <main className="paper-wrap">
        <EditorContent editor={editor} className="paper" />
      </main>
    </div>
  )
}
