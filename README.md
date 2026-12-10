# Prompt Master

One-click prompt rewriting for Claude Code. A row of buttons sits just above the prompt box: type a rough prompt, press **✨ Prompt Master**, and your draft is rewritten in place. Nothing is sent until you review it and press Enter.

## Features

| Button / command | What it does |
| --- | --- |
| **✨ Prompt Master** · `/pm` | Rewrites the draft in the box: goal first, context, constraints, output format, what "done" looks like. Keeps your facts; missing details become `[placeholders]`. |
| **Preset** · `/pm <preset>` | Cycles General → Marketing → Email → Research → Code → Study. Each preset is a checklist the rewrite must cover (Marketing: objective and KPI, market, INR lakh/crore for India, budget, audience, channels, measurement, estimates labelled, ASCI/DPDP flags). |
| Clarifying questions | When a good rewrite would need a fact it would otherwise invent, up to 3 questions with suggested answers are added to your prompt box. Edit them and press Rewrite. |
| **Critique** · `/pm-critique` | Scores the draft out of 10: strengths, what is missing, the one fix to make first. |
| **Undo** · `/pm-undo` | Restores your original draft (until you send). |
| **Again** | A fresh rewrite of the original draft. |
| **Why?** | Up to 3 notes on what changed and why it helps. |
| **Model** | Recommends a Claude model and effort level for the rewritten task, with a faster and a more careful option. |
| Secret redaction | API keys and tokens (Anthropic, OpenAI, AWS, GitHub, Slack, Google, Meta), card numbers, Aadhaar, PAN and `password=` style values are replaced with `[REDACTED]` locally, before the draft is sent to the model. Pattern-based: it will not catch everything. |

Each rewrite or critique is one extra Sonnet call, billed to your session like any other request.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install prompt-master --marketplace nicksaltr/prompt-master
```

Answer `y` to add the marketplace, then pick a scope (user scope keeps it in every session).

From a shell:

```
claude plugin install prompt-master --marketplace nicksaltr/prompt-master
```

In the desktop app: click + next to the prompt box, then Plugins, Add marketplace with `nicksaltr/prompt-master`, then Add plugin.

Already installed? Update with `claude plugin marketplace update prompt-master`, then `claude plugin update prompt-master@prompt-master`.

## Notes

- Works in Claude Code (terminal, desktop, VS Code, mobile), not in regular claude.ai chats.
- Another plugin named `prompt-master` exists in the plugin directory; if both are installed, the one installed on the machine takes precedence.

MIT licensed.
