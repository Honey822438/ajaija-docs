import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit' // v3 StarterKit already includes Underline
import Toolbar from '../components/Toolbar'
import ShareDialog from '../components/ShareDialog'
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
        editor.commands.setContent(d.content, { emitUpdate: false })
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

  if (state === 'loading') return <p className="page">Loading document…</p>
  if (state === 'no-access')
    return (
      <div className="page">
        <h2>No access</h2>
        <p>This document doesn't exist or hasn't been shared with you.</p>
        <Link to="/">← Back to documents</Link>
      </div>
    )
  if (state === 'error' || !doc || !editor)
    return <p className="page error">Could not load this document. <Link to="/">Back</Link></p>

  const isOwner = doc.owner_id === userId
  const statusText = { saved: 'Saved', saving: 'Saving…', error: 'Error saving' }[status]

  return (
    <div className="page">
      <header className="topbar">
        <Link to="/">← Documents</Link>
        <span className="badge">{isOwner ? 'Owned by you' : `Shared with you by ${doc.owner?.email}`}</span>
        <span className={status === 'error' ? 'error' : 'muted'}>{statusText}</span>
        {isOwner && <button className="share-btn" onClick={() => setShowShare(true)}>Share</button>}
      </header>
      {showShare && <ShareDialog docId={id} onClose={() => setShowShare(false)} />}
      <input
        className="title-input"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onBlur={saveTitle}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        maxLength={200}
      />
      {titleError && <p className="error">{titleError}</p>}
      <Toolbar editor={editor} />
      <EditorContent editor={editor} className="editor" />
    </div>
  )
}
