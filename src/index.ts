import { defineExtension } from 'reactive-vscode'
import { version } from '../package.json'
import { useCommands } from './commands'
import { useCodeLenses } from './providers/codelenses'
import { useCompletions } from './providers/completions'
import { useHovers } from './providers/hovers'
import { logger } from './utils'

/**
 * VS Code lifecycle hooks for registering and disposing commands and providers.
 */
const { activate, deactivate } = defineExtension(context => {
  logger.info(`✅ Activated, v${version}`)

  // Register the URL command before providers create CodeLens links to it.
  useCommands()

  useHovers(context)
  useCodeLenses(context)
  useCompletions(context)
})

export { activate, deactivate }
