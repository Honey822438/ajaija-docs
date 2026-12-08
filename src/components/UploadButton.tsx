import { useRef, useState, type ChangeEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { generateJSON } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import { fileToHtml, validateFile } from '../lib/importFile'
import { createDoc } from '../lib/docs'

export default function UploadButton() {
  const input = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = '' // allow picking the same file again
    if (!file) return
    setError('')
    const problem = validateFile(file.name, file.size)
    if (problem) return setError(problem)

    setBusy(true)
    try {
      const { title, html } = fileToHtml(file.name, await file.text())
      const content = generateJSON(html, [StarterKit]) // HTML → TipTap JSON (what we store)
      const id = await createDoc(title, content)
      navigate(`/doc/${id}`)
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }

  return (
    <span className="upload">
      <button onClick={() => input.current?.click()} disabled={busy}>
        {busy ? 'Importing…' : 'Import file'}
      </button>
      <span className="muted">Supported: .txt, .md (max 1 MB)</span>
      <input ref={input} type="file" accept=".txt,.md" hidden onChange={handleFile} />
      {error && <p className="error">{error}</p>}
    </span>
  )
}
