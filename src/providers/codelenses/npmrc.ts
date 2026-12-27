import { useDisposable } from 'reactive-vscode'
import { CodeLens, EventEmitter, workspace } from 'vscode'
import { config } from '../../config'
import { isNpmrcCodeLensKey, NPMRC_CODELENS_ITEMS } from '../../constants/npmrc'
import { commands, scopedConfigs } from '../../meta'
import { logger } from '../../utils'
import type {
  CodeLensProvider,
  DocumentSelector,
  Event,
  ProviderResult,
  TextDocument,
} from 'vscode'

/**
 * Adds a documentation link to each recognized .npmrc assignment.
 */
export class NPMRCCodeLensProvider implements CodeLensProvider {
  /**
   * Local files whose names end in .npmrc.
   */
  public static selector: DocumentSelector = {
    pattern: '/**/*.npmrc',
    scheme: 'file',
  }

  /**
   * Emitter disposed with the extension's reactive scope.
   */
  readonly #onDidChangeCodeLenses = useDisposable(new EventEmitter<void>())

  /**
   * Listens for changes to extension settings so VS Code can refresh existing lenses.
   */
  public constructor() {
    useDisposable(
      workspace.onDidChangeConfiguration(event => {
        if (event.affectsConfiguration(scopedConfigs.scope)) {
          this.#onDidChangeCodeLenses.fire()
        }
      }),
    )
  }

  /**
   * Requests a refresh when settings in the extension's scope change.
   */
  public onDidChangeCodeLenses: Event<void> = this.#onDidChangeCodeLenses.event

  /**
   * Finds documented settings in document order.
   *
   * @param document - Configuration file to scan one line at a time.
   * @returns Links spanning the matching lines, or an empty list when disabled.
   */
  public provideCodeLenses(document: TextDocument): ProviderResult<CodeLens[]> {
    if (!config.enableCodeLens) {
      return []
    }

    const codeLenses: CodeLens[] = []

    for (let lineIndex = 0; lineIndex < document.lineCount; lineIndex += 1) {
      const line = document.lineAt(lineIndex)
      // Ignore comment lines and capture the base key for both key= and key[]=.
      const match = /^\s*(?<key>[^\s=[\]#;]+)(?:\[\])?\s*=/u.exec(line.text)
      const key = match?.groups?.key

      if (key != null && isNpmrcCodeLensKey(key)) {
        const codelensItem = NPMRC_CODELENS_ITEMS[key]

        logger.info(`🟩 Created codeLens for: ${key}`)

        codeLenses.push(
          new CodeLens(line.range, {
            arguments: [codelensItem.url],
            command: commands.openExternalUrl,
            title: 'view docs',
          }),
        )
      }
    }

    return codeLenses
  }
}
