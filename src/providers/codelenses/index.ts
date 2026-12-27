import { languages } from 'vscode'
import { NpmPackageCodeLensProvider } from './npmPackage'
import { NPMRCCodeLensProvider } from './npmrc'
import type { ExtensionContext } from 'vscode'

/**
 * Registers package and .npmrc links for the lifetime of the extension.
 */
export function useCodeLenses(context: ExtensionContext) {
  context.subscriptions.push(
    languages.registerCodeLensProvider(
      NPMRCCodeLensProvider.selector,
      new NPMRCCodeLensProvider(),
    ),

    languages.registerCodeLensProvider(
      NpmPackageCodeLensProvider.selector,
      new NpmPackageCodeLensProvider(),
    ),
  )
}
