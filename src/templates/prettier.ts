/**
 * @file prettier
 */

import { unindent as $ } from '@ntnyq/utils'

/**
 * Shared Prettier configuration with overrides for HTML, CSS and SCSS.
 */
export const prettierConfigTemplate = $`
  // @ts-check

  import { defineConfig } from '@ntnyq/prettier-config'

  export default defineConfig({
    overrides: [
      {
        files: ['**/*.html'],
        options: {
          singleAttributePerLine: false,
        },
      },
      {
        files: ['**/*.{css,scss}'],
        options: {
          singleQuote: false,
        },
      },
    ],
  })
`

/**
 * Prettier exclusions for dependencies, assets, output and the pnpm lockfile.
 */
export const prettierIgnoreTemplate = $`
  node_modules
  *.min.*
  public

  dist
  coverage

  pnpm-lock.yaml
`
