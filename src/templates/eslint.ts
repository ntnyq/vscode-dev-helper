/**
 * @file eslint
 */

import { unindent as $ } from '@ntnyq/utils'

/**
 * Starter `eslint.config.mjs` using `@ntnyq/eslint-config`.
 */
export const eslintConfigTemplate = $`
  // @ts-check

  import { defineESLintConfig } from '@ntnyq/eslint-config'

  export default defineESLintConfig()
`
