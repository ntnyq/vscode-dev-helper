import { interopDefault } from '@ntnyq/utils'
import { getWholeDocumentRange } from '../../utils/vscode'
import type { TextEditor } from 'vscode'

/**
 * Strips types from the selection or the whole document if nothing is selected.
 *
 * @param editor - Source editor whose file name determines TS or TSX parsing.
 */
export async function stripeTypes(editor: TextEditor) {
  const { document, selection } = editor
  const range = selection.isEmpty ? getWholeDocumentRange(document) : selection
  const tsCode = document.getText(range)

  const { transpile } = await interopDefault(import('oxidase'))

  const jsCode = transpile(tsCode, document.fileName)

  await editor.edit(editBuilder => {
    editBuilder.replace(range, jsCode)
  })
}
