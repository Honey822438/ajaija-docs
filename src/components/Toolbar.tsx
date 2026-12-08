import { useEditorState, type Editor } from '@tiptap/react'

// Each button runs a TipTap command; "active" highlights the button when the cursor is inside that format.
export default function Toolbar({ editor }: { editor: Editor }) {
  const is = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: editor.isActive('bold'),
      italic: editor.isActive('italic'),
      underline: editor.isActive('underline'),
      h1: editor.isActive('heading', { level: 1 }),
      h2: editor.isActive('heading', { level: 2 }),
      bullet: editor.isActive('bulletList'),
      ordered: editor.isActive('orderedList'),
    }),
  })

  const chain = () => editor.chain().focus()
  const buttons = [
    { label: 'B', title: 'Bold', active: is.bold, run: () => chain().toggleBold().run() },
    { label: 'I', title: 'Italic', active: is.italic, run: () => chain().toggleItalic().run() },
    { label: 'U', title: 'Underline', active: is.underline, run: () => chain().toggleUnderline().run() },
    { label: 'H1', title: 'Heading 1', active: is.h1, run: () => chain().toggleHeading({ level: 1 }).run() },
    { label: 'H2', title: 'Heading 2', active: is.h2, run: () => chain().toggleHeading({ level: 2 }).run() },
    { label: '• List', title: 'Bullet list', active: is.bullet, run: () => chain().toggleBulletList().run() },
    { label: '1. List', title: 'Numbered list', active: is.ordered, run: () => chain().toggleOrderedList().run() },
  ]

  return (
    <div className="toolbar">
      {buttons.map((b) => (
        <button key={b.title} title={b.title} className={b.active ? 'active' : ''} onClick={b.run}>
          {b.label}
        </button>
      ))}
    </div>
  )
}
