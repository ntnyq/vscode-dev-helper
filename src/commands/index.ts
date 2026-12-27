import { useActiveTextEditor, useCommand } from 'reactive-vscode'
import { SnippetString, window } from 'vscode'
import { config } from '../config'
import {
  ALERT_DEFAULT_SYNTAX,
  ALERT_DEFAULT_UPPERCASE_TYPE,
  ALERT_PRESET_CUSTOM,
  markdownAlertPresets,
} from '../constants/alert'
import { LANGUAGES_MARKDOWN } from '../constants/language'
import { BUILTIN_COMMANDS } from '../constants/shared'
import { commands } from '../meta'
import {
  eslintConfigTemplate,
  gitAttributesTemplate,
  gitBlameIgnoreRevsTemplate,
  gitIgnoreTemplate,
  oxfmtJsoncTemplate,
  oxlintJsoncTemplate,
  packageJsonTemplate,
  prettierConfigTemplate,
  prettierIgnoreTemplate,
} from '../templates'
import {
  createAlert,
  createInlineCode,
  createSummaryDetail,
  createTable,
  executeCommand,
  logger,
  openExternalURL,
  upperFirst,
} from '../utils'
import { createFileInWorkspace, emptyFolder } from './helper/fs'
import type { TextEditor, Uri } from 'vscode'

/**
 * Maximum number of body cells the Create Table command accepts in one edit.
 */
const MAX_TABLE_CELL_COUNT = 10_000

/**
 * Registers extension commands, including the URL handler used by CodeLens.
 */
export function useCommands() {
  const editor = useActiveTextEditor()

  useCommand(commands.enableCodelens, () => {
    config.update('enableCodeLens', true)
  })

  useCommand(commands.disableCodelens, () => {
    config.update('enableCodeLens', false)
  })

  useCommand(commands.openExternalUrl, (url: string) => {
    if (url.length === 0) {
      return
    }

    openExternalURL(url)
  })

  registerEditorCommands(editor)
  registerFileCommands()
  registerMarkdownCommands(editor)
}

/**
 * Reactive reference shared by commands so they can follow editor changes.
 */
type ActiveEditor = ReturnType<typeof useActiveTextEditor>

/**
 * Registers type stripping and JSON sorting for the active editor.
 *
 * @param editor - Active editor reference read when each command runs.
 */
function registerEditorCommands(editor: ActiveEditor) {
  useCommand(commands.stripeTypes, async () => {
    if (!editor.value) {
      return
    }

    logger.info('🟩 Stripe types')

    const { stripeTypes } = await import('./helper/stripeTypes')

    await stripeTypes(editor.value)
    await executeCommand(BUILTIN_COMMANDS.formatDocument)

    await window.showInformationMessage('Types striped')
  })

  useCommand(commands.sortJson, async () => {
    if (!editor.value) {
      return
    }

    logger.info('🟩 Sort JSON')

    const { sortJson } = await import('./helper/sortJson')

    const applied = await sortJson(editor.value)

    if (!applied) {
      return
    }

    await executeCommand(BUILTIN_COMMANDS.formatDocument)

    await window.showInformationMessage('JSON sorted')
  })
}

/**
 * Registers file generators and the Explorer action for emptying a folder.
 */
function registerFileCommands() {
  useCommand(commands.generateNodeVersion, (folderUri?: Uri) =>
    createFileInWorkspace('.node-version', config.nodeVersion, folderUri),
  )

  useCommand(commands.emptyFolder, emptyFolder)

  const fileCommands = [
    [commands.generateGitattributes, '.gitattributes', gitAttributesTemplate],
    [commands.generateGitignore, '.gitignore', gitIgnoreTemplate],
    [
      commands.generateGitBlameIgnoreRevs,
      '.git-blame-ignore-revs',
      gitBlameIgnoreRevsTemplate,
    ],
    [commands.generateEslintConfig, 'eslint.config.mjs', eslintConfigTemplate],
    [
      commands.generatePrettierConfig,
      'prettier.config.mjs',
      prettierConfigTemplate,
    ],
    [commands.generateOxfmtConfig, '.oxfmtrc.jsonc', oxfmtJsoncTemplate],
    [commands.generateOxlintConfig, '.oxlintrc.jsonc', oxlintJsoncTemplate],
    [
      commands.generatePrettierIgnore,
      '.prettierignore',
      prettierIgnoreTemplate,
    ],
    [commands.generatePackageJson, 'package.json', packageJsonTemplate],
  ] as const

  for (const [command, filePath, content] of fileCommands) {
    useCommand(command, (folderUri?: Uri) =>
      createFileInWorkspace(filePath, content, folderUri),
    )
  }
}

/**
 * Registers inline code wrapping in any language and block insertion in Markdown and MDX.
 *
 * @param editor - Active editor reference read when each command runs.
 */
function registerMarkdownCommands(editor: ActiveEditor) {
  useCommand(commands.insertInlineCode, async () => {
    const activeEditor = editor.value

    if (!activeEditor || activeEditor.selection.isEmpty) {
      return
    }

    logger.info('🟩 Insert Inline Code')

    const { document, selection } = activeEditor
    const content = document.getText(selection)

    await activeEditor.edit(editBuilder => {
      editBuilder.replace(selection, createInlineCode(content))
    })
  })

  useCommand(commands.createAlert, () =>
    withMarkdownEditor(editor, insertAlert),
  )
  useCommand(commands.createTable, () =>
    withMarkdownEditor(editor, insertTable),
  )
  useCommand(commands.createSummaryDetail, () =>
    withMarkdownEditor(editor, insertSummaryDetail),
  )
}

/**
 * Runs an insertion only when the active document uses Markdown or MDX.
 *
 * @param editor - Reference to check before opening any prompts.
 * @param insert - Callback that receives the editor captured at invocation.
 */
async function withMarkdownEditor(
  editor: ActiveEditor,
  insert: (activeEditor: TextEditor) => Promise<void>,
) {
  const activeEditor = editor.value

  if (!activeEditor) {
    return
  }

  if (!LANGUAGES_MARKDOWN.includes(activeEditor.document.languageId)) {
    await window.showWarningMessage('Only markdown and mdx is supported')

    return
  }

  await insert(activeEditor)
}

/**
 * Resolves the configured alert preset for the type picker.
 *
 * @returns The built-in or custom preset, or `undefined` for an unknown
 *   preset or an empty list of alert types.
 */
function getAlertPreset() {
  const custom = config.alertPreset === ALERT_PRESET_CUSTOM
  const preset = custom
    ? {
        types: config.alertTypes,
        syntax: config.alertSyntax,
        uppercaseType: config.alertUppercaseType,
      }
    : markdownAlertPresets.find(item => item.name === config.alertPreset)

  if (!preset || preset.types.length === 0) {
    if (custom) {
      window.showWarningMessage('Please add alert types in settings')
    }

    return undefined
  }

  return preset
}

/**
 * Prompts for an alert type and wraps the selection, using an example for blank text.
 * Dismissing the picker leaves the document unchanged.
 *
 * @param activeEditor - Editor whose selection is captured before the prompt.
 */
async function insertAlert(activeEditor: TextEditor) {
  const preset = getAlertPreset()

  if (!preset) {
    return
  }

  // Keep the original selection if focus changes while the picker is open.
  const alertSelection = activeEditor.selection
  const content = activeEditor.document.getText(alertSelection)
  const selectedType = await window.showQuickPick(
    preset.types.map(type => ({
      label: upperFirst(type),
      type,
    })),
    {
      canPickMany: false,
      placeHolder: 'Select alert type',
      title: 'Select alert type',
    },
  )

  if (!selectedType) {
    return
  }

  const { type } = selectedType

  const alertText = createAlert({
    content,
    marker: config.alertMarker,
    syntax: preset.syntax ?? ALERT_DEFAULT_SYNTAX,
    type,
    uppercaseType: preset.uppercaseType ?? ALERT_DEFAULT_UPPERCASE_TYPE,
  })

  // appendText keeps snippet syntax in the selected Markdown literal.
  const isInserted = await activeEditor.insertSnippet(
    new SnippetString().appendText(alertText),
    alertSelection,
    { keepWhitespace: true, undoStopAfter: true, undoStopBefore: true },
  )

  if (!isInserted) {
    return
  }

  await window.showInformationMessage(`${type.toUpperCase()} Created`)
}

/**
 * Inserts a table using the requested dimensions (`4x3` means four body rows and three columns).
 * The header and separator are excluded from the cell limit.
 *
 * @param activeEditor - Editor targeted by the snippet after the prompt.
 */
async function insertTable(activeEditor: TextEditor) {
  const input = await window.showInputBox({
    prompt: 'Input table size, e.g. 4x3',
    title: 'Create Table',
    validateInput(size) {
      const trimmedSize = size.trim()

      if (!trimmedSize) {
        return 'Please input table size'
      }

      if (!/^\d+x\d+$/u.test(trimmedSize)) {
        return 'Please use format like [4x3]'
      }

      const [rowCount, columnCount] = trimmedSize.split('x').map(Number)

      if (
        !Number.isSafeInteger(rowCount) ||
        !Number.isSafeInteger(columnCount) ||
        rowCount <= 0 ||
        columnCount <= 0
      ) {
        return 'Please use positive safe integers for table dimensions'
      }

      // Two safe integers can still produce an oversized table.
      if (rowCount * columnCount > MAX_TABLE_CELL_COUNT) {
        return `Please use at most ${MAX_TABLE_CELL_COUNT} table cells`
      }

      return null
    },
    value: '4x3',
  })
  const trimmedInput = input?.trim() ?? ''

  if (!trimmedInput) {
    return
  }

  const [rowCount, columnCount] = trimmedInput.split('x').map(Number)

  const alertText = createTable({
    columnCount,
    rowCount,
  })

  await activeEditor.insertSnippet(new SnippetString(alertText))

  await executeCommand(BUILTIN_COMMANDS.formatDocument)

  await window.showInformationMessage(
    `Table ${rowCount}x${columnCount} Created`,
  )
}

/**
 * Inserts a collapsible section with placeholder text and requests formatting.
 *
 * @param activeEditor - Editor that receives the summary and body snippet.
 */
async function insertSummaryDetail(activeEditor: TextEditor) {
  const content = createSummaryDetail()

  await activeEditor.insertSnippet(new SnippetString(content))

  await executeCommand(BUILTIN_COMMANDS.formatDocument)

  await window.showInformationMessage(`Summary detail Created`)
}
