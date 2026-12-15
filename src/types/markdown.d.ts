/**
 * Title and content of a collapsible Markdown section.
 */
export interface CreateSummaryDetailOptions {
  /**
   * Markdown shown when the section is expanded.
   * @default 'This is content'
   */
  content?: string
  /**
   * Summary visible even when the section is collapsed.
   * @default 'This is title'
   */
  title?: string
}

/**
 * Dimensions and alignment of a Markdown table.
 */
export interface CreateTableOptions {
  /**
   * Number of cells in each row, including the header.
   */
  columnCount: number
  /**
   * Number of body rows, excluding the header and separator.
   */
  rowCount: number
  /**
   * Alignment applied to every column.
   * @default 'center'
   */
  align?: 'center' | 'left' | 'right'
}

/**
 * Alert type, body and formatting passed to `createAlert`.
 */
export type CreateMarkdownAlertOptions = Pick<
  MarkdownAlertPreset,
  'marker' | 'syntax' | 'uppercaseType'
> & {
  /**
   * Type to insert in the alert header, before any case conversion.
   */
  type: string
  /**
   * Alert body. Blank text also uses the placeholder.
   * @default An example sentence containing the uppercased alert type.
   */
  content?: string
}

/**
 * Supported alert types and formatting for a Markdown dialect.
 */
export interface MarkdownAlertPreset {
  /**
   * Preset identifier. Select `custom` to use the user's alert settings.
   */
  name: 'custom' | 'github' | 'obsidian' | 'vitepress'
  /**
   * Alert types offered in the command's Quick Pick.
   */
  types: string[]
  /**
   * Blockquote type prefix. An empty string also uses the default.
   * @default '!'
   */
  marker?: string
  /**
   * Markdown format. The command supplies a fallback for presets that omit it.
   * @default 'container'
   */
  syntax?: 'blockquote' | 'container'
  /**
   * Whether to uppercase the type in the alert header.
   * @default false
   */
  uppercaseType?: boolean
}
