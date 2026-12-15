/**
 * @file package.json
 */

import { unindent as $ } from '@ntnyq/utils'

/**
 * Minimal package.json for a private ESM project with no scripts.
 */
export const packageJsonTemplate = $`
  {
    "name": "playground",
    "type": "module",
    "version": "0.0.0",
    "private": true,
    "license": "MIT",
    "scripts": {}
  }
`
