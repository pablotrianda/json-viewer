export interface WorkspaceSettings {
  viMode: boolean
  jqFilter: boolean
}

export const DEFAULT_SETTINGS: WorkspaceSettings = {
  viMode: false,
  jqFilter: false,
}

export function parseSettings(value: unknown): WorkspaceSettings {
  if (typeof value !== 'object' || value === null) return DEFAULT_SETTINGS
  const record = value as Record<string, unknown>
  return {
    viMode: record.viMode === true,
    jqFilter: record.jqFilter === true,
  }
}
