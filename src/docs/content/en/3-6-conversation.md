## Chats and sessions

Each agent has its own chats, possibly several threads. Desktop and mobile reopen **the most recent agent and chat for that instance**. Sessions are always checked together with instance and agent, never reused across instances.

## Streaming over SSE

```text
You submit a task
        ↓
An independent run context starts (detached from the HTTP request)
        ↓
Engine stdout JSONL → unified events
        ↓
SSE broadcasts text / tool / command / usage / plan
        ↓
UI merges by message and event ID → final answer saved + completion notice
```

- Thinking, tools, commands and the answer arrive **progressively**;
- **A dropped SSE connection doesn't cancel the task** — reopen and resume;
- Streamed text and the final result are de-duplicated, not appended twice.

## Task planning

Turn on "task plan" when sending, and long tasks show a structured card:

| Stage | Meaning |
| --- | --- |
| planning | Building the plan |
| running (step / total) | Executing a step |
| done | Finished |
| failed / interrupted | Failed or stopped |

Progress reflects **real steps reported by the engine**, not time or tokens; the same plan state feeds the Live Activity.

## Task queue

**An agent runs one main task at a time.** Sending while it's busy lets you choose:

| Option | Behavior |
| --- | --- |
| Interrupt first | The new task jumps the queue and the current one stops |
| Add to queue | Saved as `queued`, picked up when the current task ends |

```text
queued → running → done / failed
Manual Stop → hold → resume with "Continue queue"
```

Normal completion pulls the next item; **a manual Stop pauses the queue**. Only items not yet started can be edited or cancelled, and each item still gets its own approvals.

## Steer the task that is running

While an agent is working, you can add a requirement or change direction, for example “Also collect the error logs.” This is **steering the current task**: the extra instruction goes to the turn that is already running, and **the current task continues** instead of stopping because of it.

If you send a message while the agent is busy, the app says a task is running and offers "Steer current task" and "Add to queue". To stop the current task and run the new one first, use "Interrupt first" from the task queue above. The three differ as follows:

| Choice | Effect on the current task | When the new content takes effect |
| --- | --- | --- |
| **Steer current task** | The current task keeps running | Added to the running turn as an extra instruction; when it is delivered through a tool callback, the adjustment happens after the current tool finishes |
| **Add to queue** | The current task keeps running | Starts as the next task after the current one ends |
| **Interrupt first** | The current task stops | The new task jumps to the front and runs first |

- While a task is running, the composer suggests adding instructions or adjusting the current task, and the send button reads "Steer".
- Steering applies only to **the turn that is running now**. It is not carried into later tasks.
- If that turn is not ready yet, has already ended, or does not support steering, the app asks you to send again or add the message to the queue.
- If the pending steering text is too long, shorten it or add it to the queue instead.
- Steering does not change the permission gateway. Commands involved in the extra instruction are still approved under the usual rules.

> [!TIP]
> To adjust what is being done now, steer the current task. To do the next thing after it finishes, add it to the queue. To stop the current task and do something else, use interrupt first.

## Images and attachments

- Paste, drop or pick images and preview them before sending — **up to 6 per message**;
- Images are compressed and stored locally, optionally synced to OSS;
- Claude receives multimodal attachments directly; Pi does the same when the model supports images; Codex / Cursor get readable workspace paths;
- Local image paths in Codex / Cursor answers render only from your home or workspace allowlist, never from `.ssh`, `.aws` or Keychains.

## The timeline

Tool calls, approvals, results, attachments and final states share one traceable timeline. Finished commands fold by default, pending ones stay open, **retries are new rounds** that keep earlier errors, and durations use server time.
