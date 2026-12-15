/**
 * @file git
 */

import { unindent as $ } from '@ntnyq/utils'

/**
 * Git exclusions for local files, dependencies, caches and build output.
 */
export const gitIgnoreTemplate = $`
  .DS_Store
  node_modules
  *.log*
  *.local
  *.vsix
  .eslintcache
  *.tsbuildinfo

  **/.vitepress/cache
  **/.vitepress/temp

  **/dist
  **/coverage

  .vitest/

  output/
`

/**
 * Git attributes for LF line endings and binary image and font files.
 */
export const gitAttributesTemplate = $`
  # Normalize text files to LF
  * text=auto eol=lf

  # Images
  *.png binary
  *.jpg binary
  *.jpeg binary
  *.gif binary
  *.webp binary
  *.avif binary
  *.ico binary

  # Fonts
  *.ttf binary
  *.otf binary
  *.woff binary
  *.woff2 binary

  # Videos
  *.mp4 binary
  *.mov binary
`

/**
 * Instructions for configuring the revisions that `git blame` should skip.
 */
export const gitBlameIgnoreRevsTemplate = $`
  # git-blame ignored revisions
  # To configure, run
  #   git config blame.ignoreRevsFile .git-blame-ignore-revs
  # Requires Git > 2.23
  # See https://git-scm.com/docs/git-blame#Documentation/git-blame.txt---ignore-revs-fileltfilegt
`
