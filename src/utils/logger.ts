/**
 * @file Logger
 */

import { defineLogger } from 'reactive-vscode'
import { displayName } from '../meta'

/**
 * Logger for the VS Code output channel named after the extension.
 */
export const logger = defineLogger(displayName)
