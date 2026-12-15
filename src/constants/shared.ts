/**
 * @file Shared constants
 */

/**
 * Completion values for boolean settings.
 */
export const BOOL_COMPLETION_ITEMS = ['true', 'false'] as const

/**
 * Built-in VS Code command identifiers used by the extension.
 */
export const BUILTIN_COMMANDS = Object.freeze({
  /**
   * Runs the active document's formatter after an edit.
   */
  formatDocument: 'editor.action.formatDocument',
})
