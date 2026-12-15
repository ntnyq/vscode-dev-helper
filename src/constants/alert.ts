import type { MarkdownAlertPreset } from '../types/markdown'

/**
 * Preset name that selects the user-defined alert settings.
 */
export const ALERT_PRESET_CUSTOM = 'custom'

/**
 * Marker before the alert type in a blockquote.
 */
export const ALERT_DEFAULT_MARKER = '!'

/**
 * Fallback syntax when the preset omits the alert format.
 */
export const ALERT_DEFAULT_SYNTAX = 'container'

/**
 * Whether to uppercase the alert type by default.
 */
export const ALERT_DEFAULT_UPPERCASE_TYPE = false

/**
 * Built-in Markdown alert presets available in the extension settings.
 */
export const markdownAlertPresets: MarkdownAlertPreset[] = [
  /**
   * @see https://github.com/orgs/community/discussions/16925
   */
  {
    marker: '!',
    name: 'github',
    syntax: 'blockquote',
    types: ['note', 'tip', 'important', 'warning', 'caution'],
    uppercaseType: true,
  },
  /**
   * @see https://vitepress.dev/guide/markdown#custom-containers
   */
  {
    name: 'vitepress',
    syntax: 'container',
    types: ['info', 'tip', 'warning', 'danger', 'details'],
    uppercaseType: false,
  },
  /**
   * @see https://help.obsidian.md/Editing+and+formatting/Callouts
   */
  {
    marker: '!',
    name: 'obsidian',
    syntax: 'blockquote',
    types: [
      'note',
      'abstract',
      'summary',
      'tldr',
      'info',
      'todo',
      'tip',
      'hint',
      'important',
      'success',
      'check',
      'done',
      'question',
      'help',
      'faq',
      'warning',
      'caution',
      'attention',
      'failure',
      'fail',
      'missing',
      'danger',
      'error',
      'bug',
      'example',
      'quote',
      'cite',
    ],
    uppercaseType: false,
  },
]
