import { ALERT_DEFAULT_MARKER } from '../constants/alert'
import { WHITESPACE } from '../constants/common'
import type {
  CreateMarkdownAlertOptions,
  CreateSummaryDetailOptions,
  CreateTableOptions,
} from '../types/markdown'

/**
 * Header options left after selecting the alert syntax and splitting the body.
 */
type ResolvedOptions = Omit<CreateMarkdownAlertOptions, 'content' | 'syntax'>

/**
 * Creates a blockquote-style alert block.
 *
 * @param lines - Body lines, or an empty array to insert an example.
 * @param options - Type, marker and casing for the header.
 * @returns A blockquote with a marker on every line, including blank lines.
 */
function createBlockquoteAlert(
  lines: string[],
  options: ResolvedOptions,
): string {
  const marker =
    options.marker == null || options.marker === ''
      ? ALERT_DEFAULT_MARKER
      : options.marker

  return `
> [${marker}${options.uppercaseType === true ? options.type.toUpperCase() : options.type}]
${
  lines.length > 0
    ? lines.map(line => `> ${line}`).join('\n')
    : `> This is an example for ${options.type.toUpperCase()}`
}`.trimStart()
}

/**
 * Creates a container-style alert block.
 *
 * @param lines - Body lines, or an empty array to insert an example.
 * @param options - Type and casing for the opening fence.
 * @returns A fenced container with a newline after the closing fence.
 */
function createContainerAlert(
  lines: string[],
  options: ResolvedOptions,
): string {
  return `
::: ${options.uppercaseType === true ? options.type.toUpperCase() : options.type}
${
  lines.length > 0
    ? lines.join('\n')
    : `This is an example for ${options.type.toUpperCase()}`
}
:::
`.trimStart()
}

/**
 * Renders a Markdown alert using the selected syntax.
 *
 * @param options - Alert body and formatting with the preset already applied.
 * @returns The alert, or an empty string for missing or unsupported syntax.
 */
export function createAlert(options: CreateMarkdownAlertOptions): string {
  // Test for blank input without trimming indentation from nonempty lines.
  const content = options.content ?? ''
  const lines = content.trim() ? content.split(/\r?\n/u) : []

  if (options.syntax === 'container') {
    return createContainerAlert(lines, options)
  }

  if (options.syntax === 'blockquote') {
    return createBlockquoteAlert(lines, options)
  }

  return ''
}

/**
 * Wraps text in an inline code span, preserving embedded backticks and spaces.
 *
 * @param content - Text to wrap.
 * @returns A markdown inline code span.
 */
export function createInlineCode(content: string): string {
  const backticks = content.match(/`+/gu) ?? []
  let delimiterLength = 1

  // The delimiter must be longer than any backtick run inside the span.
  for (const run of backticks) {
    delimiterLength = Math.max(delimiterLength, run.length + 1)
  }

  const delimiter = '`'.repeat(delimiterLength)
  // Padding separates edge backticks from the delimiters. Markdown strips one
  // space at each end of a padded span unless the entire span is spaces.
  const needsPadding =
    content.startsWith('`') ||
    content.endsWith('`') ||
    (content.startsWith(' ') && content.endsWith(' ') && /\S/u.test(content))
  const padding = needsPadding ? ' ' : ''

  return `${delimiter}${padding}${content}${padding}${delimiter}`
}

/**
 * Markdown separator for each column alignment.
 */
const separatorMap = {
  /**
   * Colons at both ends center the column.
   */
  center: ':---:',
  /**
   * A leading colon aligns the column to the left.
   */
  left: ':---',
  /**
   * A trailing colon aligns the column to the right.
   */
  right: '---:',
} as const

/**
 * Creates a Markdown table with an empty header and body.
 *
 * @param options - Column count, body row count and shared alignment.
 * @returns The table, or an empty string if either dimension is below one.
 */
export function createTable(options: CreateTableOptions): string {
  const { columnCount, rowCount, align = 'center' } = options

  if (columnCount < 1 || rowCount < 1) {
    return ''
  }

  // Five spaces match the width of the default centered separator (`:---:`).
  const header = `|${Array.from({ length: columnCount }).fill(WHITESPACE.repeat(5)).join('|')}|`
  const separator = `|${Array.from({ length: columnCount })
    .fill(separatorMap[align])
    .join('|')}|`
  const body = Array.from({ length: rowCount }).fill(header).join('\n')

  return [header, separator, body].join('\n')
}

/**
 * Creates a collapsible Markdown section with a visible summary.
 *
 * @param options - Summary and body. Only omitted fields use placeholders.
 * @returns A `<details>` block containing the summary and body.
 */
export function createSummaryDetail(
  options: CreateSummaryDetailOptions = {},
): string {
  const { title = 'This is title', content = 'This is content' } = options

  return `
<details>
<summary>${title}</summary>

<br>

${content}
</details>
  `.trim()
}
