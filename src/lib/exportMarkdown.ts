// Converts TipTap JSON (what we store) into Markdown text, and downloads it as a .md file.
// Supports what our editor can produce: headings, paragraphs, bullet/numbered lists,
// bold, italic, underline (kept as <u>…</u>, since Markdown has no underline) and line breaks.

type Mark = { type: string }
export type JSONNode = { type?: string; text?: string; marks?: Mark[]; attrs?: Record<string, unknown>; content?: JSONNode[] }

function inline(nodes: JSONNode[] = []): string {
  return nodes
    .map((n) => {
      if (n.type === 'hardBreak') return '  \n'
      let text = n.text ?? ''
      for (const mark of n.marks ?? []) {
        if (mark.type === 'bold') text = `**${text}**`
        if (mark.type === 'italic') text = `*${text}*`
        if (mark.type === 'underline') text = `<u>${text}</u>`
      }
      return text
    })
    .join('')
}

function block(node: JSONNode, indent = ''): string {
  switch (node.type) {
    case 'heading':
      return `${'#'.repeat(Number(node.attrs?.level ?? 1))} ${inline(node.content)}`
    case 'paragraph':
      return indent + inline(node.content)
    case 'bulletList':
    case 'orderedList':
      return (node.content ?? [])
        .map((item, i) => {
          const marker = node.type === 'bulletList' ? '- ' : `${i + 1}. `
          const [first, ...rest] = (item.content ?? []).map((child) => block(child, indent + '   ').trimStart())
          return [indent + marker + (first ?? ''), ...rest.map((r) => indent + '   ' + r)].join('\n')
        })
        .join('\n')
    default:
      return inline(node.content)
  }
}

export function toMarkdown(doc: JSONNode): string {
  return (doc.content ?? []).map((n) => block(n)).join('\n\n').trim() + '\n'
}

export function downloadMarkdown(title: string, doc: JSONNode): void {
  const blob = new Blob([toMarkdown(doc)], { type: 'text/markdown' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `${title.trim().replace(/[\\/:*?"<>|]/g, '-') || 'document'}.md`
  link.click()
  URL.revokeObjectURL(link.href)
}
