/**
 * VS Code utilities
 */

import { Buffer } from 'node:buffer'
import {
  env,
  Range,
  Uri,
  commands as vscodeCommands,
  window,
  workspace,
  WorkspaceEdit,
} from 'vscode'
import type { TextDocument } from 'vscode'

/**
 * Opens a URL using the system external handler.
 *
 * @param url - The URL to open.
 */
export function openExternalURL(url: string) {
  const uri = Uri.parse(url)

  env.openExternal(uri)
}

/**
 * Executes a VS Code command with optional arguments.
 *
 * @param command - The command identifier.
 * @param args - Arguments passed to the command.
 */
export async function executeCommand(command: string, ...args: unknown[]) {
  await vscodeCommands.executeCommand(command, ...args)
}

/**
 * Returns the validated range that covers the whole document.
 *
 * @param document - The target text document.
 * @returns A range from the start of the document to its actual end.
 */
export function getWholeDocumentRange(document: TextDocument): Range {
  // validateRange clamps this out-of-bounds line to the end of the last line.
  const oneLineMoreRange = new Range(0, 0, document.lineCount, 0)

  return document.validateRange(oneLineMoreRange)
}

/**
 * Creates a file without overwriting existing content.
 *
 * @param filepath - Path relative to the target folder.
 * @param content - Text to encode as UTF-8. Defaults to an empty file.
 * @param folderUri - Explicit target. If omitted, use the only workspace folder
 *   or prompt the user to choose among multiple folders.
 * @returns `false` if no folder is available, the picker is dismissed or the
 *   edit is declined. Returns `true` after a successful edit.
 * @throws Propagates workspace errors to the calling command.
 */
export async function generateFileInWorkspace(
  filepath: string,
  content = '',
  folderUri?: Uri,
): Promise<boolean> {
  let targetFolder = folderUri

  if (!targetFolder) {
    const folders = workspace.workspaceFolders

    if (!folders || folders.length === 0) {
      await window.showWarningMessage(
        'Open a workspace folder to generate files',
      )

      return false
    }

    if (folders.length === 1) {
      targetFolder = folders[0].uri
    } else {
      const selectedFolder = await window.showWorkspaceFolderPick({
        placeHolder: `Select a folder for ${filepath}`,
      })

      targetFolder = selectedFolder?.uri
    }
  }

  if (!targetFolder) {
    return false
  }

  const fileUri = Uri.joinPath(targetFolder, filepath)
  const edit = new WorkspaceEdit()

  edit.createFile(fileUri, {
    contents: Buffer.from(content),
    ignoreIfExists: false,
    overwrite: false,
  })

  if (!(await workspace.applyEdit(edit))) {
    await window.showErrorMessage(
      `Could not create ${filepath}. The file may already exist or the folder may not be writable.`,
    )

    return false
  }

  return true
}
