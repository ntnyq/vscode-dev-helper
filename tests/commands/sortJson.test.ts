import { assert, beforeEach, describe, expect, it, vi } from 'vitest'
import { useCommands } from '../../src/commands'
import { sortJson } from '../../src/commands/helper/sortJson'
import { commands } from '../../src/meta'
import {
  commands as vscodeCommands,
  createEditor,
  window,
} from '../helpers/vscode'
import type { TextEditor } from 'vscode'

vi.mock('vscode', () => import('../helpers/vscode'))

const { useActiveTextEditor, useCommand } = vi.hoisted(() => ({
  useActiveTextEditor: vi.fn<() => { value: TextEditor }>(),
  useCommand: vi.fn<(id: string, handler: () => unknown) => void>(),
}))

vi.mock('reactive-vscode', () => ({
  defineConfig: () => ({}),
  defineLogger() {
    return {
      info: () => undefined,
    }
  },
  useActiveTextEditor,
  useCommand,
}))

beforeEach(() => {
  vi.resetAllMocks()
})

describe('sortJson', () => {
  it('sorts nested JSONC objects while preserving array order and values', async () => {
    const { editor, range, replace } = createEditor(`{
      // Comments and trailing commas are accepted.
      "z": [{ "b": 2, "a": 1 }, null, false],
      "a": { "z": "last", "a": "first", },
    }`)

    await sortJson(editor)

    expect(replace).toHaveBeenCalledExactlyOnceWith(
      range,
      '{\n  "a": {\n    "a": "first",\n    "z": "last"\n  },\n  "z": [\n    {\n      "a": 1,\n      "b": 2\n    },\n    null,\n    false\n  ]\n}',
    )
    expect(window.showErrorMessage).not.toHaveBeenCalled()
  })

  it('accepts a top-level array and sorts its objects', async () => {
    const { editor, range, replace } = createEditor('[{"z": 1, "a": 2}, 3]')

    await sortJson(editor)

    expect(replace).toHaveBeenCalledExactlyOnceWith(
      range,
      '[\n  {\n    "a": 2,\n    "z": 1\n  },\n  3\n]',
    )
  })

  it.each(['{}', '[]'])('preserves an empty %s', async text => {
    const { editor, range, replace } = createEditor(text)

    await sortJson(editor)

    expect(replace).toHaveBeenCalledExactlyOnceWith(range, text)
  })

  it.each(['null', 'true', '42', '"hello"'])(
    'rejects the primitive root %s without editing',
    async text => {
      const { editor, replace } = createEditor(text)

      await sortJson(editor)

      expect(window.showErrorMessage).toHaveBeenCalledExactlyOnceWith(
        'Selected JSON must be an object or array.',
      )
      expect(replace).not.toHaveBeenCalled()
    },
  )

  it('leaves the document untouched when parsing fails', async () => {
    const { editor, replace } = createEditor('{"unfinished":')

    await expect(sortJson(editor)).rejects.toThrow(SyntaxError)

    expect(replace).not.toHaveBeenCalled()
  })
})

async function runCommand(editor: TextEditor) {
  useActiveTextEditor.mockReturnValue({ value: editor })
  useCommands()
  const command = useCommand.mock.calls.find(([id]) => id === commands.sortJson)

  assert.isDefined(command)
  await command[1]()
}

describe('Sort JSON command', () => {
  it('skips formatting and success feedback for a primitive root', async () => {
    const { editor, edit } = createEditor('  42  ')

    await runCommand(editor)

    expect(edit).not.toHaveBeenCalled()
    expect(window.showErrorMessage).toHaveBeenCalledOnce()
    expect(vscodeCommands.executeCommand).not.toHaveBeenCalled()
    expect(window.showInformationMessage).not.toHaveBeenCalled()
  })

  it('skips formatting and success feedback when the edit is declined', async () => {
    const { editor, edit } = createEditor('{"b":1,"a":2}')

    edit.mockResolvedValueOnce(false)

    await runCommand(editor)

    expect(edit).toHaveBeenCalledOnce()
    expect(vscodeCommands.executeCommand).not.toHaveBeenCalled()
    expect(window.showInformationMessage).not.toHaveBeenCalled()
  })

  it('formats and reports success after applying the edit', async () => {
    const { editor } = createEditor('{"b":1,"a":2}')

    await runCommand(editor)

    expect(vscodeCommands.executeCommand).toHaveBeenCalledExactlyOnceWith(
      'editor.action.formatDocument',
    )
    expect(window.showInformationMessage).toHaveBeenCalledExactlyOnceWith(
      'JSON sorted',
    )
  })
})
