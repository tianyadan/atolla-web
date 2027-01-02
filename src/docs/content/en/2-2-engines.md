## Supported engines

Agents ship no model; they drive engine CLIs on your computer. Atolla pins verified versions:

| Engine | Command | Description | Pinned version |
| --- | --- | --- | --- |
| Claude | `claude` | Anthropic Claude Code | `2.1.185` |
| Codex | `codex` | OpenAI Codex CLI | `0.153.4` |
| Cursor | `agent` | Cursor Agent CLI | `2026.10.22-27dcf5f` |
| Pi | `pi` | Pi Coding Agent | `1.12.0` |

## Install commands

### Claude Code

```bash
npm install -g @anthropic-ai/claude-code@2.1.185
# China mirror
npm install -g @anthropic-ai/claude-code@2.1.185 --registry=https://registry.npmmirror.com
```

### Codex CLI

```bash
npm install -g @openai/codex@0.153.4
# China mirror
npm install -g @openai/codex@0.153.4 --registry=https://registry.npmmirror.com
```

### Cursor Agent

Cursor has no npm package. Atolla's onboarding generates a **version-pinned** command that downloads the package for your OS and architecture from `downloads.cursor.com`, installs it to `~/.local/share/cursor-agent/versions/<version>`, and links `agent` and `cursor-agent` in `~/.local/bin`.

> [!TIP]
> If `agent` isn't found afterwards, add `~/.local/bin` to your `PATH` and reopen the terminal.

### Pi

Install Pi from Settings → Engines → Pi with **Download & install**. One-click install works on macOS and Linux arm64/x64 and needs Node.js and npm; Node.js 24 is suggested. Other environments can expand the install command:

```bash
npm install -g @earendil-works/pi-coding-agent@1.12.0
# China mirror
npm install -g @earendil-works/pi-coding-agent@1.12.0 --registry=https://registry.npmmirror.com
```

Upgrade an existing install with `pi update self`. Then configure model providers on the same Pi card.

## Sign in

Run Claude Code, Codex CLI or Cursor Agent once in a terminal and **complete that engine's own sign-in**. Atolla never creates accounts or buys plans for you.

Pi does not use that CLI sign-in. Under Settings → Engines → Pi → Add provider, choose DeepSeek, Kimi, Zhipu, MiniMax, Alibaba Cloud Model Studio, or a custom compatible endpoint, then enter an API key and default model. One vendor can keep several independent accounts.

## Confirm in Atolla

Re-run the check in onboarding or Settings → Engines. Each engine shows install state, path and version, health and last check, plus **usage windows** when available.

## About usage

Usage is read from local credentials or CLI sources only — **Atolla never changes your accounts, plans or tokens**. It is informational, does not drive scheduling and never pauses or reassigns tasks. "Unavailable" means the vendor has no stable usage API, not that your quota is zero.
