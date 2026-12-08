import { useEditorState, type Editor } from '@tiptap/react'
import Icon from './Icon'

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
      canUndo: editor.can().undo(),
      canRedo: editor.can().redo(),
    }),
  })

  const chain = () => editor.chain().focus()

  // Buttons are grouped; a divider is drawn between groups.
  const groups = [
    [
      { key: 'undo', title: 'Undo (Ctrl+Z)', icon: <Icon name="undo" />, disabled: !is.canUndo, run: () => chain().undo().run() },
      { key: 'redo', title: 'Redo (Ctrl+Shift+Z)', icon: <Icon name="redo" />, disabled: !is.canRedo, run: () => chain().redo().run() },
    ],
    [
      { key: 'h1', title: 'Heading 1', icon: <b>H1</b>, active: is.h1, run: () => chain().toggleHeading({ level: 1 }).run() },
      { key: 'h2', title: 'Heading 2', icon: <b>H2</b>, active: is.h2, run: () => chain().toggleHeading({ level: 2 }).run() },
    ],
    [
      { key: 'b', title: 'Bold (Ctrl+B)', icon: <b>B</b>, active: is.bold, run: () => chain().toggleBold().run() },
      { key: 'i', title: 'Italic (Ctrl+I)', icon: <i style={{ fontFamily: 'Georgia, serif' }}>I</i>, active: is.italic, run: () => chain().toggleItalic().run() },
      { key: 'u', title: 'Underline (Ctrl+U)', icon: <u>U</u>, active: is.underline, run: () => chain().toggleUnderline().run() },
    ],
    [
      { key: 'ul', title: 'Bullet list', icon: <Icon name="bullet" />, active: is.bullet, run: () => chain().toggleBulletList().run() },
      { key: 'ol', title: 'Numbered list', icon: <Icon name="ordered" />, active: is.ordered, run: () => chain().toggleOrderedList().run() },
    ],
  ]

  return (
    <div className="toolbar" role="toolbar">
      {groups.map((group, i) => (
        <div className="tool-group" key={i}>
          {group.map((b) => (
            <button key={b.key} title={b.title} aria-label={b.title}
              className={'active' in b && b.active ? 'active' : ''}
              disabled={'disabled' in b ? b.disabled : false}
              onMouseDown={(e) => e.preventDefault()} // keep the text selection
              onClick={b.run}>
              {b.icon}
            </button>
          ))}
        </div>
      ))}
    </div>
  )
}
