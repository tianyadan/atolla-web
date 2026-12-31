## Requirements

| Item | Requirement |
| --- | --- |
| OS | macOS on **Apple silicon (arm64)** |
| Package | `Atolla-0.7.6-mac-arm64.dmg` |
| Engine | At least one of `claude`, `codex` or `agent` (see [2.2](/docs/2-2-engines)) |
| Windows / Linux | In development |

> [!WARNING]
> The current build supports Apple silicon Macs (M-series) only. Intel Macs cannot install it.

## Download

Open the [Atolla desktop 0.7.6 release](https://github.com/tianyadan/Atolla/releases/tag/desktop-macos-v0.7.6) and download `Atolla-0.7.6-mac-arm64.dmg` (not the standalone Island package).

Or use the "Download" button at the top of the website.

## Install

1. Open the `.dmg` and drag **Atolla** into Applications.
2. The desktop 0.7.6 release notes state that it is Developer ID signed and Apple-notarized. Open Atolla from Applications. If macOS still reports an unverified developer, check that you downloaded the official DMG above rather than bypassing the system security check.

## First launch

1. The bundled Go backend starts, reads config and runs migrations.
2. **Engine check** — looks for `claude`, `codex` and `agent`. Missing engines get version-locked install commands (with China mirror variants).
3. **Create an admin** — the first run asks for an admin account; later runs restore your session and recent agent chat.
4. Open the workspace and hire your first agent from the Talent Market.

> [!TIP]
> Passing the check only means the command was found. If a task stops, check usage windows under Settings → Engines.

## Where files live

| Content | Path |
| --- | --- |
| Database | `~/Library/Application Support/Atolla/data/atolla.db` |
| Backend log | `~/Library/Application Support/Atolla/logs/backend.log` |
| Desktop config | `~/Library/Application Support/Atolla/config/` |

## If startup fails

- Read `backend.log`.
- Make sure a supported engine command is on the launch `PATH` (e.g. `which claude`).
- Confirm `Atolla.app/Contents/Resources/bin/atolla-server` and `Contents/Resources/web/index.html` exist.
