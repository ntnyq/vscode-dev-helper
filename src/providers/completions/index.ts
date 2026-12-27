import { languages } from 'vscode'
import {
  NPMRCKeyCompletionProvider,
  NPMRCValueCompletionProvider,
} from './npmrc'
import type { ExtensionContext } from 'vscode'

/**
 * Registers .npmrc key and value completions with separate trigger characters.
 *
 * @param context - Extension context that disposes the registrations on deactivation.
 */
export function useCompletions(context: ExtensionContext) {
  context.subscriptions.push(
    languages.registerCompletionItemProvider(
      NPMRCKeyCompletionProvider.selector,
      new NPMRCKeyCompletionProvider(),
      NPMRCKeyCompletionProvider.trigger,
    ),

    languages.registerCompletionItemProvider(
      NPMRCValueCompletionProvider.selector,
      new NPMRCValueCompletionProvider(),
      NPMRCValueCompletionProvider.trigger,
    ),
  )
}
