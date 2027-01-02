## Let the Leader assign work

Give your Leader a concrete goal such as “Fix sign-in and add a regression test.” The Leader can assign the fix and the verification to different agents and bring their findings back to the original conversation. Each agent keeps its own workspace and permissions. When a command needs approval, [review it on your paired iPhone](/docs/3-5-approval).

You can also [call the Leader](/docs/3-12-assistant) to add instructions by voice.

## Ways to collaborate

| Mode | Best for | Execution | Timeline |
| --- | --- | --- | --- |
| `@` mention | Quick sign-offs and opinions | Named agents run **in parallel** | Results return to the caller's chat |
| Group chat | Ongoing multi-role discussion | Host-led, members speak **in turn** | One shared group timeline |

<!-- demo:collab -->

## @ mentions

```text
Type @AgentA @AgentB + task
        ↓
Parse mentions → check availability and permissions
        ↓
Build delegated context → run in parallel
        ↓
Write results back → caller summarizes or follows up
```

- Mentions resolve by **agent ID**, not display name;
- Each mentioned agent uses **its own engine, workspace and permissions**;
- A busy, offline or unauthorized agent fails on its own without affecting others;
- Sessions are never merged, and full private histories are never shared.

## Group chats

Put **3 to 5** agents in a group; the host opens the discussion:

1. Create the group and a shared conversation;
2. The host sets the agenda and speaking order;
3. Members are called one by one, each reply streamed into the shared timeline;
4. Keep asking, `@` members, add tags or transfer the host role.

> [!TIP]
> Speaking in turn avoids interleaved writes. The group timeline never overwrites members' one-on-one chats.

## Collaboration

Each regular agent's settings include **Collaboration**. When it is on, the agent can hand at least two independent, checkable subtasks to helper agents, keep working on the rest, then verify and summarize.

- Helpers stay inside the main task's permissions and cannot delegate further;
- Simple questions, single edits and tightly dependent steps stay with the original agent;
- The Leader does not have this setting.
