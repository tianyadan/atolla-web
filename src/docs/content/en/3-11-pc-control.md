Beyond monitoring and approving from your phone, Atolla lets **one PC directly control authorized digital employees on another PC via a scoped Token**. For example, use a travel laptop at the office to dispatch work to agents running on your home or lab Mac Studio with its local repos and signed-in CLI engines.

<!-- demo:pc-control -->

## Two Ways to Connect

Open **Device Management** from the desktop sidebar (or click **Connect another device ↗** on the launch screen without creating a local admin account). Two connection paths are supported:

| Mode | Flow | Best for |
| --- | --- | --- |
| **Same-relay discovery** | Click Discover to list non-revoked peers on the same relay (online = heartbeat within 60 s) → pick target PC → enter its 32-char Token | Multiple PCs connected to the same self-hosted relay |
| **Public HTTPS relay URL** | Enter the peer's public `https://` relay URL → enter its 32-char Token → verify and auto-identify the target PC | Two PCs attached to separate self-hosted relays |

> [!NOTE]
> Only `https://` relay URLs are accepted. URLs containing credentials, query strings, or hash fragments are rejected.

## Token Authorization Model

Tokens are issued from the **target PC** under **Device Management → Local Authorization**:

1. **Choose worker scope (ordinary agents only)**: select which worker agents (`is_leader === false`) the remote PC may access. **Leader agents are always excluded** from PC-to-PC grants and remain accessible only on the host PC and its paired phone.
2. **Set expiry**: choose an integer duration (`1–1200`) in **hours, days, or months**. The preview timestamp is frozen before issuance so clicking Generate never silently extends the window.
3. **Generate a 32-char Token**: the relay calls `randomBytes(24).toString('base64url')`. The plaintext Token is **shown once** on creation.
4. **Hashed storage & encrypted desktop vault**:
   - The relay SQLite database (`pc_access_grants`) stores only the **SHA-256 hash** (`token_hash`) — never the plaintext Token;
   - On the controller desktop app, the Electron main process encrypts the Token with OS `safeStorage.encryptString` into `remote-devices.json` (`0o600`);
   - The control `sessionId` stays inside the main process so the renderer cannot spoof input ownership.

> [!IMPORTANT]
> Remote endpoints under `/api/pc-access/*` accept only scoped Bearer Tokens — **never admin credentials** — and enforce rate limiting (HTTP `429`).

## What the Controller PC Can Do

Once connected, the menu bar displays **“Remote · Device Name”** and reuses the existing desktop workspace for authorized agents on the target PC:

| Capability | Actions |
| --- | --- |
| **Read & sync** | List authorized agents, read chat transcripts, avatar packs, and message images (out-of-scope agents are blocked) |
| **Dispatch & images** | Send messages (`agent.ask`) and upload chat images (`chat.image.upload`, scoped to `grant_id` and auto-cleaned on expiry) |
| **Task queue** | List, enqueue, continue, interrupt, update, cancel, and clear tasks (`agent.task_queue.*`) |
| **Task plans & stop** | View, confirm, reject, abort, and resume task plans (`agent.task_plan.*`), or stop a run (`agent.stop`) |
| **Permission approval** | Review and decide pending permission requests (`permission.decide`) |

Every command passes the unified `canExecutePcCommand` allowlist before enqueue, lease, and execution on the target PC.

## Exclusive Input Lease & Concurrency

To prevent two PCs or a phone from sending conflicting messages to the same agent simultaneously, Atolla enforces a SQLite transaction-backed **exclusive input lease**:

- Only one controller holds input ownership for a given agent at any time (`pc_input_leases` and `agent_input_owners`, using `IMMEDIATE` transactions).
- PC input leases last up to **30 seconds**, renew automatically, and **never extend past the Token expiry**.
- While PC A controls an agent on PC B:
  - Only that agent's composer is locked read-only on PC B; all other agents on PC B remain fully usable locally;
  - Mobile devices and other PCs cannot bypass the lease to send concurrently to that agent;
  - PC A's own local runs and mobile monitoring of PC A remain uninterrupted.
- **Exception**: `agent.stop`, task cancellation, and `permission.decide` **do not require the input lease**, so urgent stops and approvals are never blocked.

## Revocation, Expiry & Isolation

- **Instant SSE teardown**: the relay tracks active sessions via SSE (`GET /api/pc-access/events`). Clicking **Revoke** (or hitting expiry) pushes `event: revoked`, closes the stream, clears `pc_input_leases`, and rejects all subsequent commands.
- **Record deletion guard**: only revoked or expired grants can be deleted. Attempting to delete an active grant returns HTTP `409`.
- **Per-device isolation**: even when two PCs share identical numeric agent IDs, transcripts, drafts, attachments, and live events remain strictly isolated by device.

## Typical Use Cases

- **Remote workstation access**: drive a home or lab Mac Studio from a lightweight laptop while keeping repos, tools, and CLI logins on the workstation.
- **Temporary collaboration**: issue a time-boxed, agent-scoped Token and revoke it when the work finishes — no shared admin passwords.
- **Dual-PC workflow**: let one machine run builds and tests while another tracks progress, confirms task plans, and approves commands.
