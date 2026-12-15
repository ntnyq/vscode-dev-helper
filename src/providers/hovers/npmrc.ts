import { Hover, MarkdownString } from 'vscode'
import {
  NPMRC_CODELENS_ITEMS,
  NPMRC_CODELENS_KEYS,
} from '../../constants/npmrc'
import { logger } from '../../utils'
import type {
  DocumentSelector,
  HoverProvider,
  Position,
  ProviderResult,
  TextDocument,
} from 'vscode'
import type { NPMRCCodelensKeyUnion } from '../../constants/npmrc'

/**
 * Displays the bundled Markdown description of a .npmrc setting.
 */
export class NPMRCHoverProvider implements HoverProvider {
  /**
   * Local files named exactly .npmrc.
   */
  public static selector: DocumentSelector = {
    pattern: '/**/.npmrc',
    scheme: 'file',
  }

  /**
   * Uses the text before the first `=` to identify the setting on the line.
   *
   * @param document - Configuration file containing the setting.
   * @param position - Hover location that selects the line and highlighted word.
   * @returns The setting description, or `undefined` for an undocumented key.
   */
  public provideHover(
    document: TextDocument,
    position: Position,
  ): ProviderResult<Hover> {
    const range = document.getWordRangeAtPosition(position)
    const { text } = document.lineAt(position.line)
    const key = text.split('=')[0].trim()

    if (!key || !NPMRC_CODELENS_KEYS.includes(key)) {
      return
    }

    logger.info(`🟩 Created hover for: ${key}`)

    const content =
      NPMRC_CODELENS_ITEMS[key as NPMRCCodelensKeyUnion].description
    const markdown = new MarkdownString(content)

    // Only bundled descriptions are rendered as trusted Markdown.
    markdown.isTrusted = true
    markdown.supportHtml = true

    return new Hover(markdown, range)
  }
}
