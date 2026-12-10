export type PmStatus = 'idle' | 'working' | 'error'

declare module 'claude-code' {
  interface PluginState {
    'prompt-master': { status: PmStatus; original: string | null; note: string | null }
  }
}
