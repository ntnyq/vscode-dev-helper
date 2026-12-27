import { interopDefault } from '@ntnyq/utils'
import { useDisposable } from 'reactive-vscode'
import { CodeLens, EventEmitter, Range, workspace } from 'vscode'
import { config } from '../../config'
import { commands, scopedConfigs } from '../../meta'
import type {
  CodeLensProvider,
  DocumentSelector,
  Event,
  TextDocument,
} from 'vscode'

/**
 * Links npm imports in JavaScript and TypeScript to node-modules.dev.
 */
export class NpmPackageCodeLensProvider implements CodeLensProvider {
  /**
   * Local source files, including JSX and TSX.
   */
  public static selector: DocumentSelector = {
    pattern: '/**/*.{js,ts,jsx,tsx}',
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
   * Builds a link for each package reference with known source offsets.
   *
   * @param document - Source text and language mode used to parse imports.
   * @returns Package links, or an empty list if CodeLens is disabled, the
   *   document is empty or parsing fails with a syntax error.
   * @throws Propagates unexpected errors from package detection.
   */
  public async provideCodeLenses(document: TextDocument): Promise<CodeLens[]> {
    if (!config.enableCodeLens) {
      return []
    }

    const text = document.getText()

    if (!text) {
      return []
    }

    const { findNpmPackages } = await interopDefault(
      import('find-npm-packages'),
    )
    // JSX parsing is independent of the base language for both JSX and TSX.
    const isTypeScript = ['typescript', 'typescriptreact'].includes(
      document.languageId,
    )
    const supportsJsx = ['javascriptreact', 'typescriptreact'].includes(
      document.languageId,
    )

    try {
      const npmPackages = findNpmPackages(text, {
        language: isTypeScript ? 'ts' : 'js',
        plugins: supportsJsx ? ['jsx'] : [],
      })

      return npmPackages.flatMap(npmPackage => {
        if (npmPackage.start === null || npmPackage.end === null) {
          return []
        }

        const startPos = document.positionAt(npmPackage.start)
        const endPos = document.positionAt(npmPackage.end)

        return [
          new CodeLens(new Range(startPos, endPos), {
            arguments: [`https://node-modules.dev/#install=${npmPackage.name}`],
            command: commands.openExternalUrl,
            title: 'node-modules.dev',
          }),
        ]
      })
    } catch (error) {
      // Incomplete source is expected while the user is typing.
      if (error instanceof SyntaxError) {
        return []
      }

      throw error
    }
  }
}
