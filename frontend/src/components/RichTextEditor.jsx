import React, { useEffect, useRef } from 'react'
import { Extension } from '@tiptap/core'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import TextAlign from '@tiptap/extension-text-align'

/**
 * Custom Tiptap indentation extension for paragraphs, headings, and blockquotes,
 * with automatic list item sink/lift fallback when inside a bullet or numbered list.
 */
const IndentExtension = Extension.create({
  name: 'indent',

  addOptions() {
    return {
      types: ['paragraph', 'heading', 'blockquote'],
      minLevel: 0,
      maxLevel: 6,
    }
  },

  addGlobalAttributes() {
    return [
      {
        types: this.options.types,
        attributes: {
          indent: {
            default: 0,
            parseHTML: (element) => {
              const dataIndent = Number.parseInt(
                element.getAttribute('data-indent') || '',
                10
              )
              if (!Number.isNaN(dataIndent)) {
                return Math.max(this.options.minLevel, Math.min(this.options.maxLevel, dataIndent))
              }
              const marginLeft = element.style?.marginLeft || ''
              if (marginLeft.endsWith('rem')) {
                const level = Math.round(Number.parseFloat(marginLeft) / 2)
                return Number.isNaN(level)
                  ? 0
                  : Math.max(this.options.minLevel, Math.min(this.options.maxLevel, level))
              }
              return 0
            },
            renderHTML: (attributes) => {
              if (!attributes.indent || attributes.indent <= 0) {
                return {}
              }
              return {
                'data-indent': String(attributes.indent),
                style: `margin-left: ${attributes.indent * 2}rem`,
              }
            },
          },
        },
      },
    ]
  },

  addCommands() {
    const updateIndent =
      (delta) =>
      ({ tr, state, dispatch }) => {
        const { selection } = state
        let updated = false

        state.doc.nodesBetween(selection.from, selection.to, (node, pos) => {
          if (this.options.types.includes(node.type.name)) {
            const current = node.attrs.indent || 0
            const next = Math.max(
              this.options.minLevel,
              Math.min(this.options.maxLevel, current + delta)
            )
            if (next !== current) {
              tr.setNodeMarkup(pos, undefined, { ...node.attrs, indent: next })
              updated = true
            }
          }
        })

        if (updated && dispatch) {
          dispatch(tr)
        }
        return updated
      }

    return {
      indent:
        () =>
        ({ commands, editor }) => {
          if (editor.isActive('listItem')) {
            return commands.sinkListItem('listItem')
          }
          return updateIndent(1)({
            tr: editor.state.tr,
            state: editor.state,
            dispatch: editor.view.dispatch,
          })
        },
      outdent:
        () =>
        ({ commands, editor }) => {
          if (editor.isActive('listItem')) {
            return commands.liftListItem('listItem')
          }
          return updateIndent(-1)({
            tr: editor.state.tr,
            state: editor.state,
            dispatch: editor.view.dispatch,
          })
        },
    }
  },

  addKeyboardShortcuts() {
    return {
      Tab: () => this.editor.commands.indent(),
      'Shift-Tab': () => this.editor.commands.outdent(),
    }
  },
})

const ToolbarButton = ({ active = false, disabled = false, onClick, title, children }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    title={title}
    aria-label={title}
    aria-pressed={active}
    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1 transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
      active
        ? 'bg-[#5B3DF5] text-white shadow-xs'
        : 'text-slate-600 hover:text-slate-900 hover:bg-indigo-50'
    }`}
  >
    {children}
  </button>
)

const RichTextEditor = ({ value = '', onChange, disabled = false }) => {
  const lastEmittedHtmlRef = useRef(value || '')

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph', 'blockquote'],
        alignments: ['left', 'center', 'right', 'justify'],
      }),
      IndentExtension,
    ],
    content: value || '',
    editable: !disabled,
    onUpdate: ({ editor: instance }) => {
      const html = instance.getHTML()
      lastEmittedHtmlRef.current = html
      onChange?.(html)
    },
  })

  useEffect(() => {
    if (!editor) return
    editor.setEditable(!disabled)
  }, [editor, disabled])

  useEffect(() => {
    if (!editor || typeof value !== 'string') return
    if (value !== lastEmittedHtmlRef.current && value !== editor.getHTML()) {
      editor.commands.setContent(value, false)
      lastEmittedHtmlRef.current = editor.getHTML()
    }
  }, [editor, value])

  if (!editor) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 min-h-[280px]" />
    )
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden focus-within:border-[#5B3DF5] focus-within:ring-2 focus-within:ring-[#5B3DF5]/15 transition-all">
      {/* Formatting Toolbar */}
      <div className="flex flex-wrap items-center gap-1 px-3 py-2.5 bg-[#F8F7FF] border-b border-indigo-100">
        {/* Paragraph & Headings */}
        <div className="flex items-center gap-1 pr-2 border-r border-indigo-100">
          <ToolbarButton
            title="Normal Paragraph"
            active={editor.isActive('paragraph')}
            disabled={disabled}
            onClick={() => editor.chain().focus().setParagraph().run()}
          >
            P
          </ToolbarButton>
          <ToolbarButton
            title="Heading 1"
            active={editor.isActive('heading', { level: 1 })}
            disabled={disabled}
            onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          >
            H1
          </ToolbarButton>
          <ToolbarButton
            title="Heading 2"
            active={editor.isActive('heading', { level: 2 })}
            disabled={disabled}
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          >
            H2
          </ToolbarButton>
          <ToolbarButton
            title="Heading 3"
            active={editor.isActive('heading', { level: 3 })}
            disabled={disabled}
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          >
            H3
          </ToolbarButton>
        </div>

        {/* Inline Formatting */}
        <div className="flex items-center gap-1 px-1.5 border-r border-indigo-100">
          <ToolbarButton
            title="Bold"
            active={editor.isActive('bold')}
            disabled={disabled}
            onClick={() => editor.chain().focus().toggleBold().run()}
          >
            <span className="font-extrabold">B</span>
          </ToolbarButton>
          <ToolbarButton
            title="Italic"
            active={editor.isActive('italic')}
            disabled={disabled}
            onClick={() => editor.chain().focus().toggleItalic().run()}
          >
            <span className="italic font-serif">I</span>
          </ToolbarButton>
        </div>

        {/* Text Alignment (TextAlign extension) */}
        <div className="flex items-center gap-1 px-1.5 border-r border-indigo-100">
          <ToolbarButton
            title="Align Left"
            active={editor.isActive({ textAlign: 'left' })}
            disabled={disabled}
            onClick={() => editor.chain().focus().setTextAlign('left').run()}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 6h18M3 12h12M3 18h16" strokeLinecap="round" />
            </svg>
          </ToolbarButton>
          <ToolbarButton
            title="Align Center"
            active={editor.isActive({ textAlign: 'center' })}
            disabled={disabled}
            onClick={() => editor.chain().focus().setTextAlign('center').run()}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 6h18M6 12h12M4 18h16" strokeLinecap="round" />
            </svg>
          </ToolbarButton>
          <ToolbarButton
            title="Align Right"
            active={editor.isActive({ textAlign: 'right' })}
            disabled={disabled}
            onClick={() => editor.chain().focus().setTextAlign('right').run()}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 6h18M9 12h12M5 18h16" strokeLinecap="round" />
            </svg>
          </ToolbarButton>
          <ToolbarButton
            title="Justify"
            active={editor.isActive({ textAlign: 'justify' })}
            disabled={disabled}
            onClick={() => editor.chain().focus().setTextAlign('justify').run()}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 6h18M3 12h18M3 18h18" strokeLinecap="round" />
            </svg>
          </ToolbarButton>
        </div>

        {/* Lists & Blockquote */}
        <div className="flex items-center gap-1 px-1.5 border-r border-indigo-100">
          <ToolbarButton
            title="Bullet List"
            active={editor.isActive('bulletList')}
            disabled={disabled}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="4" cy="6" r="1" fill="currentColor" />
              <circle cx="4" cy="12" r="1" fill="currentColor" />
              <circle cx="4" cy="18" r="1" fill="currentColor" />
              <path d="M9 6h12M9 12h12M9 18h12" strokeLinecap="round" />
            </svg>
          </ToolbarButton>
          <ToolbarButton
            title="Numbered List"
            active={editor.isActive('orderedList')}
            disabled={disabled}
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M10 6h11M10 12h11M10 18h11" strokeLinecap="round" />
              <path d="M4 6h1v4M4 10h2M4 14h2l-2 3h2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </ToolbarButton>
          <ToolbarButton
            title="Blockquote"
            active={editor.isActive('blockquote')}
            disabled={disabled}
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M10 11H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6c0 2.5-1.5 4-4 5M19 11h-4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6c0 2.5-1.5 4-4 5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </ToolbarButton>
        </div>

        {/* Indentation */}
        <div className="flex items-center gap-1 px-1.5 border-r border-indigo-100">
          <ToolbarButton
            title="Decrease Indent"
            disabled={disabled}
            onClick={() => editor.chain().focus().outdent().run()}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 6H11M21 12H11M21 18H11M7 8l-4 4 4 4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </ToolbarButton>
          <ToolbarButton
            title="Increase Indent"
            disabled={disabled}
            onClick={() => editor.chain().focus().indent().run()}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 6H11M21 12H11M21 18H11M3 8l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </ToolbarButton>
        </div>

        {/* Undo / Redo */}
        <div className="flex items-center gap-1 pl-1">
          <ToolbarButton
            title="Undo"
            disabled={disabled || !editor.can().undo()}
            onClick={() => editor.chain().focus().undo().run()}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </ToolbarButton>
          <ToolbarButton
            title="Redo"
            disabled={disabled || !editor.can().redo()}
            onClick={() => editor.chain().focus().redo().run()}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m15 14 5-5-5-5M20 9H9.5a5.5 5.5 0 0 0 0 11H13" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </ToolbarButton>
        </div>
      </div>

      {/* Editor Surface */}
      <div className="px-4 py-3.5 blog-rich-content">
        <EditorContent editor={editor} />
      </div>
    </div>
  )
}

export default RichTextEditor
