# Prompt Master

Prompt rewriting in two places: a one-click button in Claude Code, and `pm:` commands in regular Claude chat.

## In Claude Code: the button

 A row of buttons sits just above the prompt box: type a rough prompt, press **✨ Prompt Master**, and your draft is rewritten in place. Nothing is sent until you review it and press Enter.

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
| Secret redaction | Before anything is sent to the model, keys and tokens (Anthropic, OpenAI, Stripe, Razorpay, AWS, GitHub, Slack, Google, Meta, HubSpot, JWT, Bearer, private keys), checksum-valid card and Aadhaar numbers, a PAN next to the word "PAN", and labelled passwords are replaced with `[REDACTED]` on your machine. Ad, campaign and account IDs and amounts are left alone. Pattern-based: it will not catch everything. |
| Safety warnings | Shown without a click: if the rewrite adds a link, an email address, a download-and-run or delete command, or a "send the conversation" instruction, or if the model ignored an instruction hidden in pasted text or dropped anything from your draft. Also counts the `[placeholders]` left to fill. |

Drafts over 40,000 characters are refused rather than cut off. Typing in the box or sending a prompt while a rewrite runs means the rewrite is discarded, never written over your text.

Each rewrite or critique is one extra Sonnet call, billed to your session like any other request.

## In Claude chat: `pm:` commands

Chat has no way for a plugin to add buttons, so there you type a short command before your rough prompt:

| Type | Get |
| --- | --- |
| `pm: <rough prompt>` | The rewrite, then Claude's answer to it |
| `pm only: <rough prompt>` | Just the rewrite, in a copy-ready block |
| `pm marketing: …` (or `email`, `research`, `code`, `study`) | The rewrite follows that preset's checklist; combine as `pm only marketing:` |
| `pm critique: <rough prompt>` | A score out of 10 and the one fix to make first |
| `pm pick: <rough prompt>` | The rewrite plus a model recommendation |
| `pm why` · `pm again` · `pm undo` · `pm help` | Explain, redo, answer the original, list commands |

The chat version warns you when a draft contains something that looks like a credential (and never repeats it), flags instructions hidden in pasted text, and says when anything was dropped. Unlike the button, it cannot strip secrets before sending: by the time Claude reads the message, it has been sent.

To add it to Claude chat, save the plugin to your claude.ai account (see Install).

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

For Claude chat: open a `prompt-master.plugin` file of this repository in a Claude chat and press **Save plugin**, then **Continue**, to keep it with your claude.ai account.

Already installed? Update with `claude plugin marketplace update prompt-master`, then `claude plugin update prompt-master@prompt-master`.

## Notes

- The button works in Claude Code (terminal, desktop, VS Code, mobile); chat gets the `pm:` commands.
- Another plugin named `prompt-master` exists in the plugin directory; if both are installed, the one installed on the machine takes precedence.

MIT licensed.
