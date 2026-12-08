import { marked } from 'marked'

export const MAX_FILE_BYTES = 1024 * 1024 // 1 MB
export const ALLOWED_EXTENSIONS = ['.txt', '.md']

export type ImportedFile = { title: string; html: string }

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/** Checks name/size before reading. Returns an error message or null. */
export function validateFile(name: string, size: number): string | null {
  const ext = name.slice(name.lastIndexOf('.')).toLowerCase()
  if (!name.includes('.') || !ALLOWED_EXTENSIONS.includes(ext)) {
    return 'Unsupported file type. Supported: .txt, .md (max 1 MB)'
  }
  if (size > MAX_FILE_BYTES) return 'File is too large. Maximum size is 1 MB.'
  if (size === 0) return 'File is empty.'
  return null
}

/** Turns file text into HTML the editor understands. .md → rich text; .txt → paragraphs. */
export function fileToHtml(name: string, text: string): ImportedFile {
  const problem = validateFile(name, new Blob([text]).size)
  if (problem) throw new Error(problem)
  if (text.trim() === '') throw new Error('File is empty.')

  const title = name.replace(/\.(txt|md)$/i, '').trim().slice(0, 200) || 'Imported document'
  const html = name.toLowerCase().endsWith('.md')
    ? (marked.parse(text, { async: false }) as string)
    : text
        .split(/\r?\n\s*\r?\n/) // blank line = new paragraph
        .map((para) => `<p>${escapeHtml(para).replace(/\r?\n/g, '<br>')}</p>`)
        .join('')
  return { title, html }
}
