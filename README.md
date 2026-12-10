# Prompt Master

Adds a "✨ Prompt Master" button just above the prompt box. Type a rough prompt, click the button (or run /pm), and the draft is rewritten in place into a clearer prompt: explicit goal, context, constraints and output format, with your facts kept intact and bracketed placeholders where key info is missing. Nothing is sent: you review and press Enter. An Undo button restores your original draft until you send.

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

## Use

Type a rough prompt, then click **✨ Prompt Master** in the row above the prompt box (or run `/pm`). Review the rewrite and press Enter. **Undo** restores your original draft.
