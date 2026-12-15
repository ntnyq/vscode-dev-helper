import { extensionContext } from 'reactive-vscode'
import { languages } from 'vscode'
import { NpmPackageCodeLensProvider } from './npmPackage'
import { NPMRCCodeLensProvider } from './npmrc'

/**
 * Registers package and .npmrc links for the lifetime of the extension.
 */
export function useCodeLenses() {
  const ctx = extensionContext.value!

  ctx.subscriptions.push(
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
