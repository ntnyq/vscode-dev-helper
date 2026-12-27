import { languages } from 'vscode'
import { NPMRCHoverProvider } from './npmrc'
import type { ExtensionContext } from 'vscode'

/**
 * Registers .npmrc hover documentation for the lifetime of the extension.
 */
export function useHovers(context: ExtensionContext) {
  context.subscriptions.push(
    languages.registerHoverProvider(
      NPMRCHoverProvider.selector,
      new NPMRCHoverProvider(),
    ),
  )
}
