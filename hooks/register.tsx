import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { PmStatus } from '../types'

const status = atom({ plugin: 'prompt-master', key: 'status' } as const, 'idle' as PmStatus)
const original = atom({ plugin: 'prompt-master', key: 'original' } as const, null as string | null)
const note = atom({ plugin: 'prompt-master', key: 'note' } as const, null as string | null)

const SYSTEM = `You are Prompt Master. You rewrite a user's rough prompt for an AI assistant into a clearer, more effective prompt.

Rules:
- Keep the user's intent, facts, names, numbers and constraints exactly. Never invent data, clients, brands, markets or figures.
- Write in the user's voice (first person, as if they typed it).
- Make the task explicit: goal, context, audience, constraints, and the output format/length they want.
- Where something essential is missing, add a short bracketed placeholder like [market: India / other?] rather than guessing.
- Ask the assistant to flag assumptions and unverified numbers when the task involves data or recommendations.
- Be concise: no filler, no preamble, no role-play fluff ("You are a world-class...").
- Output ONLY the rewritten prompt text. No quotes, no explanation, no headings like "Rewritten prompt:".`

async function run($: EngineInterface): Promise<string> {
  if ((await read($, status)) === 'working') return 'Already rewriting.'
  const { text } = await $.prompt.read()
  const draft = text.trim()
  if (!draft) {
    $.ui.toast('Prompt Master: type a rough prompt first')
    return 'Nothing to rewrite: the prompt box is empty.'
  }
  await update($, status, () => 'working')
  await update($, note, () => null)
  $.ui.status('Prompt Master: rewriting…')
  try {
    const r = await $.model.complete({
      model: 'sonnet',
      system: SYSTEM,
      prompt: `Rough prompt:\n<<<\n${draft}\n>>>`,
      maxTokens: 2000,
    })
    if (!r.isAnswered || !r.text.trim()) {
      await update($, status, () => 'error')
      await update($, note, () => 'Rewrite failed; your draft is unchanged.')
      return 'Rewrite failed; draft unchanged.'
    }
    const filled = await $.prompt.fill({ text: r.text.trim(), mode: 'replace' })
    if (!filled.isFilled) {
      await update($, status, () => 'error')
      await update($, note, () => 'Could not write to the prompt box.')
      return 'Could not write to the prompt box.'
    }
    await update($, original, () => text)
    await update($, status, () => 'idle')
    $.ui.toast('Prompt Master: draft rewritten. Review, then send.')
    return 'Draft rewritten in the prompt box.'
  } catch {
    await update($, status, () => 'error')
    await update($, note, () => 'Rewrite failed; your draft is unchanged.')
    return 'Rewrite failed; draft unchanged.'
  } finally {
    $.ui.status(undefined)
  }
}


export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'pm',
      description: 'Prompt Master: rewrite the draft in the prompt box into a better prompt',
    })
    return next(e)
  })

  on('command.run', { command: 'pm' }, async $ => ({ text: await run($) }))

  // Clear the undo once the prompt is actually sent.
  on('prompt.submit', async ($, e, next) => {
    await update($, original, () => null)
    await update($, note, () => null)
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)
    const { Box, Button, Text } = $.ui.resolve(e)
    const s = await read($, status)
    const prev = await read($, original)
    const msg = await read($, note)

    return (
      <Box flexDirection="row" gap={1}>
        <Button
          key="pm-run"
          label={s === 'working' ? '✨ Rewriting…' : '✨ Prompt Master'}
          onPress={() => { void run($) }}
        />
        {prev !== null && s !== 'working' ? (
          <Button
            key="pm-undo"
            label="Undo"
            onPress={async () => {
              await $.prompt.fill({ text: prev, mode: 'replace' })
              await update($, original, () => null)
            }}
          />
        ) : null}
        {msg ? <Text dimColor>{msg}</Text> : null}
      </Box>
    )
  })
}
