## Overview

Juggling several AI subscriptions and switching between their tools is tedious and hard to manage. Atolla supports **Claude Code, Codex CLI, Cursor Agent and Pi**: each agent binds one engine, and every agent works in the same workspace — no platform switching, no checking each window for interruptions.

<!-- demo:engine-hub -->

## How it works

```text
Agent picks an engine
        ↓
agent.Run creates the engine adapter
        ↓
Claude: stream-json + hooks
Codex:  exec --json + resume
Cursor: agent JSON + resume
Pi:     RPC + session
        ↓
Unified AskEvent → SSE → chat timeline
```

Adapters in `server/internal/agent` build the command, system prompt, workspace and resume arguments; the parser turns each engine's output into unified events; the `service` layer stores messages, binds `engine_session_id` and streams to the UI.

## Unified events

| Event | Meaning |
| --- | --- |
| Text | Thinking and answers, streamed incrementally |
| Tool | File edits, browser and other tool calls |
| Command | Shell commands with approval and run state |
| Usage | Context usage and similar signals |
| Plan | Stages and steps when task planning is on |

## Engine differences

| Capability | Claude | Codex | Cursor | Pi |
| --- | --- | --- | --- | --- |
| Output | stream-json | exec --json | agent JSON | RPC |
| Resume | Native session | resume | resume | Native session |
| Pre-execution block | Hooks | Only with an equivalent pre-event | Only with an equivalent pre-event | Atolla tool approval |
| Images | Multimodal attachments | Via readable workspace paths | Via readable workspace paths | Directly when the model supports images |

> [!IMPORTANT]
> Events an engine doesn't support are never faked as pre-execution blocks. A command observed afterwards was not intercepted beforehand.

## Sessions and switching

- Each agent resumes its native session through `engine_session_id`.
- **The same agent can switch among Claude Code, Codex, Cursor and Pi.** Changing an agent's engine does not convert its session — session IDs aren't portable between engines.
- Pi can also switch to another provider account enabled on the computer. One vendor can keep several independent accounts.
- Codex and Cursor context usage is estimated from a default window, configurable via `AVATAR_CONTEXT_WINDOW_CODEX` / `AVATAR_CONTEXT_WINDOW_CURSOR` (default 200000).

## Best practices

- Organize by role, not engine — e.g. PM on Claude, frontend on Cursor, backend on Codex, and Pi when you want to choose the model provider.
- Let agents on different engines collaborate through [`@` mentions and group chats](/docs/3-3-collaboration).
- Watch usage windows under Settings → Engines. Configure Pi providers and models on the same card.
