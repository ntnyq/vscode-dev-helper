import { defineConfig } from 'reactive-vscode'
import { scopedConfigs } from './meta'
import type { NestedScopedConfigs } from './meta'

// Use the manifest's configuration scope for reactive reads and updates.
export const config = defineConfig<NestedScopedConfigs>(scopedConfigs.scope)
