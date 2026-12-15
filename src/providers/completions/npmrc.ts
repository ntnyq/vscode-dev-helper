import { CompletionItem, CompletionItemKind, CompletionList } from 'vscode'
import {
  NPMRC_COMPLETION_ITEMS,
  NPMRC_COMPLETION_KEYS,
} from '../../constants/npmrc'
import type {
  CompletionItemProvider,
  DocumentSelector,
  Position,
  ProviderResult,
  TextDocument,
} from 'vscode'
import type { NPMRCCompletionKeyUnion } from '../../constants/npmrc'

/**
 * Suggests .npmrc setting names by prefix.
 */
export class NPMRCKeyCompletionProvider implements CompletionItemProvider {
  /**
   * Local files named exactly .npmrc.
   */
  public static selector: DocumentSelector = {
    pattern: '/**/.npmrc',
    scheme: 'file',
  }

  /**
   * Literal character registered with VS Code for key completion.
   */
  public static trigger = '*'

  /**
   * Matches setting names against the current line up to the cursor.
   *
   * @param document - Configuration file being edited.
   * @param position - End of the prefix, excluding any text to its right.
   * @returns Matching keys, or all known keys for an empty prefix.
   */
  public provideCompletionItems(
    document: TextDocument,
    position: Position,
  ): ProviderResult<CompletionItem[] | CompletionList<CompletionItem>> {
    const line = document.lineAt(position)
    const lineText = `${line.text.slice(0, Math.max(0, position.character))}`

    const comletionList = NPMRC_COMPLETION_KEYS.filter(key =>
      key.startsWith(lineText),
    ).map(
      item =>
        new CompletionItem(
          { description: 'Pnpm configuration', label: item },
          CompletionItemKind.Field,
        ),
    )

    return new CompletionList(comletionList)
  }
}

/**
 * Suggests values for a single .npmrc setting.
 */
export class NPMRCValueCompletionProvider implements CompletionItemProvider {
  /**
   * Local files named exactly .npmrc.
   */
  public static selector: DocumentSelector = {
    pattern: '/**/.npmrc',
    scheme: 'file',
  }

  /**
   * Assignment delimiter that triggers value completion.
   */
  public static trigger = '='

  /**
   * Looks up the key in the text before the cursor, ignoring the first `=`.
   *
   * @param document - Configuration file being edited.
   * @param position - Cursor position just after the assignment delimiter.
   * @returns Suggested values, or an empty list for an unknown setting.
   */
  public provideCompletionItems(
    document: TextDocument,
    position: Position,
  ): ProviderResult<CompletionItem[] | CompletionList<CompletionItem>> {
    const line = document.lineAt(position)
    const lineText = `${line.text.slice(0, Math.max(0, position.character))}`
    const comletionValueList =
      NPMRC_COMPLETION_ITEMS[
        lineText.replace('=', '') as NPMRCCompletionKeyUnion
      ] ?? []

    const comletionList = comletionValueList.map(
      item =>
        new CompletionItem(
          { description: 'Pnpm configuration', label: item },
          CompletionItemKind.Value,
        ),
    )

    return new CompletionList(comletionList)
  }
}
