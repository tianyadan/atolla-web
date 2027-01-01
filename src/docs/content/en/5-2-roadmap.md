## Platform support

| Platform | Status | Notes |
| --- | --- | --- |
| macOS (Apple silicon) | ✅ v0.7.6 released | Electron app with bundled Go backend |
| macOS (Intel) | — | Not supported by the current package |
| Windows | 🚧 In development | — |
| Linux desktop | 🚧 In development | The relay itself runs on Linux servers |
| iOS | ✅ Available | Chats, approvals, Live Activity, Siri |
| Remote relay | ✅ Available | Node.js + SQLite, self-hosted, systemd |
| LAN direct | 🧪 Beta | iPhone ↔ Mac on the same network, cloud fallback |

## New in v0.6.5

- **GitHub Idea dispatch** — route issues by role, capability tags and load, with idempotent enqueue, history and re-dispatch.
- **iOS & Siri** — ask about agents, check progress, send tasks and ask the front desk; improved deep links, task plans and Live Activity sync.
- **Remote improvements** — site sign-in now lasts 30 days, plus mobile credentials, usage widgets and recovery paths.

## Known limitations

| Limitation | Detail |
| --- | --- |
| Signed build | Desktop 0.7.6 is Developer ID signed and Apple-notarized. If macOS still reports an unverified developer, check the installer source in [2.1 Download & install](/docs/2-1-install) |
| Live Activity freshness | Desktop 0.7.6 includes production APNs notification support. APNs can update a Live Activity that already exists, but cannot create a new one remotely in the background; an activity that goes without updates is marked stale |
| LAN direct unencrypted | HTTP + signatures; trusted networks only |
| Single site gate | No multi-user accounts or fine-grained RBAC yet |
| Engine differences | Pre-execution hooks, images and usage vary by engine |

## Direction

From the product design docs — **not committed release dates**:

- **Windows and Linux desktop** — in development.
- **Encrypted LAN direct** — self-signed TLS with app certificate pinning, no purchased certificate needed.
- **Relay** — optional TLS, multiple users, per-agent access control; outbound WebSocket instead of long-polling.
- **Workflows** — AI-judged conditions and resumable runs are reserved in the data model.

> [!TIP]
> Follow releases at `https://github.com/tianyadan/Atolla/releases`.
