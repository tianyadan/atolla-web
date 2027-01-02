## What the Leader is

**The Leader coordinates your team of digital employees.** You give the Leader a goal. It works out what you mean, decides whether to handle the work itself or assign it to a suitable agent, follows the work as it runs, and brings the results back into the same conversation.

Like other agents, the Leader is driven by an engine already signed in on your computer and runs on that computer. The difference is that it works for the whole team rather than for one role.

```text
You state a goal
        ↓
Leader interprets it → proposes assignments when work should be split
        ↓
You confirm (or decline) on the confirmation card
        ↓
The Leader does the work, or an agent does
        ↓
Progress is tracked → results are summarized → written back to the Leader chat
```

## How it differs from other agents

| | Leader | Other agents |
| --- | --- | --- |
| Main job | Understand goals, arrange the split, track and summarize | Finish concrete tasks in their own role and workspace |
| Execution | Can do the work itself or delegate it | Runs the tasks assigned to it |
| Voice calls | Calls start in the Leader chat | No call entry |
| PC-to-PC access | Always excluded from cross-machine grants | Can be included in an access Token |

- Each agent keeps **its own workspace, engine and permissions**. An assignment from the Leader does not loosen those limits.
- The Leader can only be operated from its own computer and the phone paired with it. See [3.11 PC-to-PC control](/docs/3-11-pc-control).
- Role, workspace and permission settings are covered in [3.2 Agents, Lumi & skills](/docs/3-2-agents).

## Understanding what you mean

Give the Leader a concrete goal, such as “Fix the sign-in failure and add a regression test.” The Leader decides whether this is a question, a status check, or work to carry out:

- Questions and progress checks are answered directly in the chat;
- Work to carry out is fixed from what you said in that turn, including its limits;
- When several people need to contribute, the Leader can split the work across agents.

You can also [call the Leader](/docs/3-12-assistant) and assign work or add instructions by voice.

## Dispatch confirmation cards

Before the Leader hands work to an agent, it shows a **confirmation card** for you to decide:

- The card shows the Leader's proposal, the assignee, the project and workspace, constraints, acceptance criteria, attachments and an estimated duration;
- You can **confirm** or **decline**;
- Work starts only after you confirm. Tasks in separate workspaces can run in parallel; writes to the same workspace are queued automatically;
- If the assignee or workspace is temporarily unavailable, confirmed work starts automatically once they are available, without another confirmation;
- High-risk requests such as deployment, pushing and deletion also go through confirmation.

> [!IMPORTANT]
> A confirmation card confirms **how a task is arranged**. It does not replace command approval. Commands that need authorization during execution still follow [3.5 Remote approval & guardrails](/docs/3-5-approval). Saying “yes” during a voice call does not replace tapping confirm on the card.

Desktop and phone show the same card, and a decision made on either side syncs to the other.

## Dispatch cards

Work is handed to an agent only after you choose **Confirm** on the confirmation card. The Leader chat then shows a **dispatch card** for the task that has gone out. After you send the work, the chat also keeps a “Leader dispatch” mark.

![Task card in the Leader chat after dispatch, showing the task number, in-progress status, title, summary, assignee and a link to task details](/manual/leader-dispatch-card.png)

The card shows:

- The task number and current status, such as in progress;
- The task title and summary;
- The **assignee**;
- **View task details**, which opens the assignee, status and duration.

The confirmation card and the dispatch card do different jobs. The confirmation card appears before work starts, so you can decide whether to proceed. The dispatch card appears after you confirm, so you can follow the task.

## What the assignee receives

After dispatch, the assignee receives a structured brief, not just a title.

![The Leader handoff in the assignee chat, with the goal, the approach you confirmed, and your latest constraints](/manual/leader-dispatch-content.png)

The brief usually includes:

- The task title, marked as a Leader handoff;
- **Goal**: the work to finish;
- **The approach you confirmed**: the plan adopted at confirmation;
- **Your latest constraints**: limits you added later. The assignee follows these as well.

The agent still uses its own workspace, engine and permissions. The Leader tracks progress and, when the work is done, summarizes the result in the original Leader chat.

## Doing the work or delegating it

The Leader has its own execution session:

- **When idle, it prefers to do the work itself**;
- **When busy**, it picks an idle agent that fits the task;
- If you name an agent, that choice is respected. If that agent is busy, the task waits for them;
- If no suitable agent is free, or the write scope conflicts with work already running, the task waits as **pending assignment** until it can be placed;
- If permissions cannot be confirmed, the task does not start automatically.

The background task list shows whether each task is run by the Leader, delegated, or waiting for assignment.

## Tracking and summarizing

- When an agent finishes, the result returns to the Leader, which checks it and summarizes it in the original conversation;
- The summary is based on the execution record and the assignee's actual reply. **It is not an independent re-test of the deliverable**;
- Results without enough evidence are marked for verification. Failed or cancelled tasks are shown separately and are not reported as completed;
- Open a task's details to see the assignee, status and duration.

## Proactive follow-ups

Besides answering your messages, the Leader can check in the background and reach out when it makes sense:

- A check can be triggered on a schedule, at random, by a task inspection, or by GitHub activity;
- After each check, the Leader stays quiet, follows up in discussion, sends a reminder, or runs a read-only investigation. If a task should be assigned, it waits for your confirmation and **does not dispatch silently**;
- When you send a message, the Leader handles your message first;
- Proactive messages are written into the Leader chat and kept distinct from messages you sent.

In **Proactive Leader** on the settings page, you can adjust:

| Setting | Effect |
| --- | --- |
| Proactive reminders | When off, the Leader may still analyze in the background but will not message you on its own |
| Phone notifications | Uses the push settings under Notifications; turning them off does not affect chat sync |
| Weekdays only | Proactive reminders only on weekdays |
| Start / end time | Limits the hours when proactive reminders are sent |
| Daily limit / minimum interval | Limits how many proactive messages are sent and how close together; 0 means no limit |
| Urgent reminders ignore hours | Allows urgent reminders to skip the weekday and hour limits |

The same page shows today's wake-ups, messages written to the chat, silent checks and failures, plus recent runs.

## Scheduled reminders

You can ask the Leader in chat to remind you about something, for example “Remind me tomorrow at 10 a.m. to check the release result”:

- When the time is clear, the Leader creates the reminder and repeats the exact time in its reply. **If the time is vague, it asks first** instead of guessing;
- A reminder is your own to-do. It is not a scheduled agent task, and it is not limited by the daily cap or hours of proactive reminders;
- The first version supports one-time reminders only.

Reminders appear in the reminder bar on the Leader page, on both desktop and phone:

| State | What you can do |
| --- | --- |
| Planned | **Keep** (confirm it should stay) or **Cancel** |
| Due | **Done** or **Cancel** |

- Cancelling asks for a second confirmation, to avoid accidental taps;
- When a reminder is due, a to-do message appears in the Leader chat. If Bark's “to-do reminder” switch is on, a notification is also sent. Bark is not sent while you are viewing the Leader chat;
- The due message stays unread until you read it. Desktop and phone share the same read state.

## Leader chat on your phone

After pairing your phone, open the Leader chat there and continue the conversation:

- Send messages and read the Leader's replies and summaries;
- Decide dispatch confirmation cards, and review dispatch cards and task progress;
- Open background tasks to see work the Leader is doing itself and work it delegated;
- View, keep, cancel or complete scheduled reminders;
- Start a voice call. Prerequisites are in [3.12 Voice calls with your assistant](/docs/3-12-assistant).

The phone reads the same Leader record stored on the computer. If the computer is offline, task status cannot update for now, and the work is not moved to another computer.
