export type PmStatus = 'idle' | 'working' | 'error'
export type PmPreset = 'general' | 'marketing' | 'email' | 'research' | 'code' | 'study'
export type PmPanel = 'none' | 'questions' | 'why' | 'critique' | 'pick'
export type PmQuestion = { question: string; suggested: string }
export type PmCritique = { score: number; strengths: string; missing: string[]; fixFirst: string }
export type PmPick = { model: string; why: string; faster: string; careful: string }

declare module 'claude-code' {
  interface PluginState {
    'prompt-master': {
      status: PmStatus
      original: string | null
      note: string | null
      preset: PmPreset
      panel: PmPanel
      questions: PmQuestion[]
      asked: boolean
      changes: string[]
      critique: PmCritique | null
      pick: PmPick | null
    }
  }
}
