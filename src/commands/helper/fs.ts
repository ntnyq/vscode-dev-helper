import { FileType, Uri, window, workspace } from 'vscode'
import { generateFileInWorkspace } from '../../utils'

/**
 * Appends a newline to the template and reports the result of file creation.
 *
 * @param filePath - Path relative to the destination folder.
 * @param content - Template text before the final newline, empty by default.
 * @param folderUri - Explorer target. Omit to select a workspace folder.
 */
export async function createFileInWorkspace(
  filePath: string,
  content = '',
  folderUri?: Uri,
) {
  try {
    const isCreated = await generateFileInWorkspace(
      filePath,
      `${content}\n`,
      folderUri,
    )

    if (isCreated) {
      await window.showInformationMessage(`File ${filePath} generated`)
    }
  } catch (error) {
    await window.showErrorMessage(`Could not create ${filePath}: ${error}`)
  }
}

/**
 * Moves the selected folder's children to the Trash after confirmation.
 * Stops at the first failure and leaves previously moved items in the Trash.
 *
 * @param folderUri - Folder explicitly selected in Explorer.
 */
export async function emptyFolder(folderUri?: Uri) {
  if (!(folderUri instanceof Uri)) {
    await window.showWarningMessage(
      'Right-click a folder in Explorer to empty it',
    )

    return
  }

  const folderLabel =
    folderUri.scheme === 'file' ? folderUri.fsPath : folderUri.toString(true)

  try {
    const stat = await workspace.fs.stat(folderUri)

    // Reject directory symlinks so their targets are never emptied implicitly.
    if (stat.type !== FileType.Directory) {
      await window.showWarningMessage(
        'Select a folder that is not a symbolic link',
      )

      return
    }

    const entries = await workspace.fs.readDirectory(folderUri)

    if (entries.length === 0) {
      await window.showInformationMessage(
        `Folder "${folderLabel}" is already empty`,
      )

      return
    }

    const confirmLabel = 'Empty Folder'
    const confirmation = await window.showWarningMessage(
      `Empty folder "${folderLabel}"?`,
      {
        detail: `All ${entries.length} items in this folder, including hidden files and subfolders, will be moved to the Trash. The folder itself will be kept.`,
        modal: true,
      },
      confirmLabel,
    )

    if (confirmation !== confirmLabel) {
      return
    }

    // The target may have changed while the confirmation dialog was open.
    const changedMessage = 'The selected folder has changed. Try again.'
    const currentStat = await workspace.fs.stat(folderUri)

    if (currentStat.type !== FileType.Directory) {
      await window.showWarningMessage(changedMessage)

      return
    }

    const currentEntries = await workspace.fs.readDirectory(folderUri)
    // Match by name and type because directory order may change between reads.
    const confirmedTypes = new Map(entries)

    if (
      currentEntries.length !== entries.length ||
      currentEntries.some(([name, type]) => confirmedTypes.get(name) !== type)
    ) {
      await window.showWarningMessage(changedMessage)

      return
    }

    for (const [name] of entries) {
      // eslint-disable-next-line no-await-in-loop -- Stop as soon as moving an item fails.
      await workspace.fs.delete(Uri.joinPath(folderUri, name), {
        recursive: true,
        useTrash: true,
      })
    }

    const remaining = await workspace.fs.readDirectory(folderUri)

    if (remaining.length > 0) {
      await window.showWarningMessage(
        `Folder "${folderLabel}" still contains items. Review its contents and try again.`,
      )

      return
    }

    await window.showInformationMessage(`Folder "${folderLabel}" emptied`)
  } catch (error) {
    await window.showErrorMessage(
      `Could not finish emptying folder "${folderLabel}": ${error}. Some items may remain in the folder.`,
    )
  }
}
