import { expect, test } from 'claude-code/testing'

const BAND = { plugin: 'prompt-master', component: 'AbovePrompt' } as const
const PROPS = { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 20, bodyColumns: 100 }

const REWRITE = JSON.stringify({
  action: 'rewrite',
  questions: [],
  rewrite: 'Write a media plan for [market] with budget ₹10 lakh.',
  changes: ['Added goal — clearer ask'],
  pick: { model: 'Sonnet · medium', why: 'routine', faster: 'Sonnet · low', careful: 'Opus · medium' },
})
const USAGE = { input_tokens: 1, output_tokens: 1, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 }
const ASK = JSON.stringify({
  action: 'ask',
  questions: [{ question: 'Which market?', suggested: 'India' }],
  rewrite: '',
  changes: [],
  pick: { model: 'Sonnet · medium', why: '', faster: '', careful: '' },
})

for (const surface of ['terminal', 'desktop'] as const) {
  test(`${surface}: rewrite fills the box, redacts, and Undo restores`, async ($, on) => {
    let box = 'media plan 10 lakh key sk-ant-abcdefghijklmnopqrstuvwxyz123'
    const sent: string[] = []
    on('ui.status', () => ({ value: undefined }))
    on('ui.toast', () => ({ value: undefined }))
    on('prompt.read', () => ({ value: { text: box, cursor: box.length } }))
    on('prompt.fill', (_, e) => {
      box = e.text
      return { isFilled: true, text: e.text, cursor: e.text.length }
    })
    on('model.complete', (_, e) => {
      sent.push(e.prompt)
      return { value: { isAnswered: true, text: REWRITE, usage: USAGE, model: 'sonnet' } }
    })

    const ui = await $.ui.mount({ ...BAND, surface, props: PROPS })
    await ui.press({ key: 'pm-run' })
    expect(box).toBe('Write a media plan for [market] with budget ₹10 lakh.')
    expect(sent[0]).toContain('[REDACTED]')
    expect(sent[0]).not.toContain('sk-ant-')

    await ui.press({ key: 'pm-undo' })
    expect(box).toBe('media plan 10 lakh key sk-ant-abcdefghijklmnopqrstuvwxyz123')
    await ui.unmount()
  })

  test(`${surface}: questions go into the box, the second press must rewrite`, async ($, on) => {
    let box = 'plan a campaign'
    const asks: boolean[] = []
    on('ui.status', () => ({ value: undefined }))
    on('ui.toast', () => ({ value: undefined }))
    on('prompt.read', () => ({ value: { text: box, cursor: box.length } }))
    on('prompt.fill', (_, e) => {
      box = e.text
      return { isFilled: true, text: e.text, cursor: e.text.length }
    })
    on('model.complete', (_, e) => {
      const allowed = e.prompt.includes('Asking is allowed.')
      asks.push(allowed)
      return { value: { isAnswered: true, text: allowed ? ASK : REWRITE, usage: USAGE, model: 'sonnet' } }
    })

    const ui = await $.ui.mount({ ...BAND, surface, props: PROPS })
    await ui.press({ key: 'pm-run' })
    expect(box).toContain('1. Which market? → India')
    await ui.press({ key: 'pm-run' })
    expect(asks).toEqual([true, false])
    expect(box).toBe('Write a media plan for [market] with budget ₹10 lakh.')
    await ui.unmount()
  })
}
