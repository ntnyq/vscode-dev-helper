import { window } from 'vscode'
import { getWholeDocumentRange } from '../../utils/vscode'
import type { TextEditor } from 'vscode'
import JSONC from 'tiny-jsonc'
import { interopDefault } from '@ntnyq/utils'

/**
 * Recursively sorts object keys throughout a JSON or JSONC document.
 * Preserves array order and removes comments and trailing commas.
 * Primitive roots trigger an error message without an edit.
 *
 * @param editor - Editor to update regardless of the current selection.
 * @returns Whether the sorted text was applied.
 * @throws SyntaxError if the document cannot be parsed.
 */
export async function sortJson(editor: TextEditor) {
  const { document } = editor
  const text = document.getText()

  const json: unknown = JSONC.parse(text)

  if (typeof json !== 'object' || json === null) {
    window.showErrorMessage('Selected JSON must be an object or array.')

    return false
  }

  const sortKeys = await interopDefault(import('sort-keys'))

  const sortedJson = sortKeys(json, { deep: true })
  // Use two-space indentation before the command runs the document formatter.
  const sortedText = JSON.stringify(sortedJson, null, 2)

  return editor.edit(editBuilder => {
    editBuilder.replace(getWholeDocumentRange(document), sortedText)
  })
}
