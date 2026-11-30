import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { EditorView } from '@codemirror/view'
import { tags } from '@lezer/highlight'

const catppuccinEditorTheme = EditorView.theme(
  {
    '&': {
      height: '100%',
      color: 'var(--ctp-text)',
      backgroundColor: 'transparent',
      fontSize: '13px',
    },
    '.cm-scroller': {
      fontFamily: 'var(--font-mono)',
      lineHeight: '1.7',
      overflow: 'auto',
    },
    '.cm-content': {
      padding: '12px 0',
      caretColor: 'var(--ctp-blue)',
    },
    '.cm-line': {
      padding: '0 14px',
    },
    '.cm-gutters': {
      backgroundColor: 'transparent',
      color: 'var(--ctp-overlay0)',
      border: 'none',
      paddingLeft: '4px',
    },
    '.cm-lineNumbers .cm-gutterElement': {
      padding: '0 8px 0 10px',
    },
    '.cm-activeLineGutter': {
      backgroundColor: 'transparent',
      color: 'var(--ctp-subtext0)',
    },
    '.cm-activeLine': {
      backgroundColor: 'color-mix(in srgb, var(--ctp-surface0) 35%, transparent)',
    },
    '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': {
      backgroundColor: 'color-mix(in srgb, var(--ctp-blue) 24%, transparent)',
    },
    '.cm-cursor, .cm-dropCursor': {
      borderLeftColor: 'var(--ctp-blue)',
      borderLeftWidth: '2px',
    },
    '.cm-matchingBracket, &.cm-focused .cm-matchingBracket': {
      backgroundColor: 'color-mix(in srgb, var(--ctp-mauve) 20%, transparent)',
      outline: '1px solid var(--ctp-mauve)',
    },
    '.cm-placeholder': {
      color: 'var(--ctp-overlay0)',
    },
    '.cm-foldPlaceholder': {
      backgroundColor: 'var(--ctp-surface0)',
      border: '1px solid var(--ctp-surface1)',
      color: 'var(--ctp-subtext0)',
    },
    '.cm-tooltip': {
      backgroundColor: 'var(--ctp-surface0)',
      border: '1px solid var(--ctp-surface1)',
      color: 'var(--ctp-text)',
    },
    '.cm-panels': {
      backgroundColor: 'var(--ctp-mantle)',
      color: 'var(--ctp-text)',
    },
  },
  { dark: true },
)

const catppuccinHighlightStyle = HighlightStyle.define([
  { tag: tags.propertyName, color: 'var(--ctp-blue)' },
  { tag: [tags.string, tags.special(tags.string)], color: 'var(--ctp-green)' },
  { tag: [tags.number, tags.integer, tags.float], color: 'var(--ctp-peach)' },
  { tag: [tags.bool, tags.null], color: 'var(--ctp-mauve)' },
  { tag: [tags.punctuation, tags.separator, tags.bracket], color: 'var(--ctp-overlay2)' },
  { tag: tags.invalid, color: 'var(--ctp-red)' },
])

export const catppuccinEditor = [catppuccinEditorTheme, syntaxHighlighting(catppuccinHighlightStyle)]
