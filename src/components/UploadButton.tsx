import { useRef, useState, type ChangeEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { generateJSON } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import { fileToHtml, validateFile } from '../lib/importFile'
import { createDoc } from '../lib/docs'
import Icon from './Icon'

// Picks a .txt/.md file, converts it to TipTap JSON, and creates a new document from it.
export default function UploadButton({ onError }: { onError: (message: string) => void }) {
  const input = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = '' // allow picking the same file again
    if (!file) return
    onError('')
    const problem = validateFile(file.name, file.size)
    if (problem) return onError(problem)

    setBusy(true)
    try {
      const { title, html } = fileToHtml(file.name, await file.text())
      const content = generateJSON(html, [StarterKit]) // HTML → TipTap JSON (what we store)
      const id = await createDoc(title, content)
      navigate(`/doc/${id}`)
    } catch (err) {
      onError((err as Error).message)
      setBusy(false)
    }
  }

  return (
    <>
      <button className="btn" onClick={() => input.current?.click()} disabled={busy}
        title="Supported: .txt, .md (max 1 MB)">
        <Icon name="upload" /> {busy ? 'Importing…' : 'Import file'}
      </button>
      <input ref={input} type="file" accept=".txt,.md" hidden onChange={handleFile} />
    </>
  )
}
