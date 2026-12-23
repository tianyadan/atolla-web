import { useEffect, useMemo, useRef, useState } from 'react'
import { useI18n } from '../../i18n/I18nProvider'
import OrbitAvatar from '../../avatar/OrbitAvatar'
import type { AvatarState } from '../../avatar/model'
import {
  AUTH_COMMAND,
  MAC_CHATS,
  pickMacReply,
  statusLabel,
  type AuthPhase,
  type MacChatItem,
} from './macChats'
import './MacAppScreen.css'

export type MacAppScreenProps = {
  /** 授权演示：idle / pending / approved / denied */
  authPhase?: AuthPhase
  onAllow?: () => void
  onDeny?: () => void
  /** 覆盖头像状态（授权演示时） */
  avatarStateOverride?: AvatarState
  className?: string
}

type FeedItem =
  | { kind: 'agent-intro'; id: string }
  | { kind: 'user'; id: string; text: string; withThumb?: boolean }
  | { kind: 'agent'; id: string; text: string; elapsed: string }
  | { kind: 'working'; id: string }
  | { kind: 'auth'; id: string }
  | { kind: 'command-done'; id: string }

/**
 * Atolla macOS 桌面应用界面：侧栏会话、主会话区、可交互输入。
 */
export default function MacAppScreen({
  authPhase = 'idle',
  onAllow,
  onDeny,
  avatarStateOverride,
  className = '',
}: MacAppScreenProps) {
  const { t, locale } = useI18n()
  const [chatId, setChatId] = useState(MAC_CHATS[0].id)
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(true)
  const [elapsed, setElapsed] = useState(18)
  const [feed, setFeed] = useState<FeedItem[]>([])
  const feedRef = useRef<HTMLDivElement>(null)
  const timers = useRef<number[]>([])

  const chat = useMemo(
    () => MAC_CHATS.find((c) => c.id === chatId) ?? MAC_CHATS[0],
    [chatId],
  )

  const avatarState: AvatarState =
    avatarStateOverride ?? (authPhase !== 'idle' ? (authPhase === 'pending' ? 'waiting' : authPhase === 'approved' ? 'working' : authPhase === 'denied' ? 'error' : 'idle') : busy ? 'replying' : 'idle')

  useEffect(() => {
    setFeed(baseFeed(t))
  }, [locale, t])

  useEffect(() => {
    const id = window.setInterval(() => setElapsed((n) => n + 1), 1000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    requestAnimationFrame(() => {
      const el = feedRef.current
      if (el) el.scrollTop = el.scrollHeight
    })
  }, [feed, authPhase])

  useEffect(() => {
    return () => {
      timers.current.forEach((t) => window.clearTimeout(t))
    }
  }, [])

  useEffect(() => {
    if (authPhase === 'pending') {
      setFeed((prev) => {
        if (prev.some((i) => i.kind === 'auth')) return prev
        return [
          ...prev.filter((i) => i.kind !== 'command-done' && i.kind !== 'working'),
          { kind: 'auth', id: `auth-${Date.now()}` },
        ]
      })
      setBusy(true)
    }
    if (authPhase === 'approved') {
      setFeed((prev) => {
        const withoutAuth = prev.filter((i) => i.kind !== 'auth' && i.kind !== 'working')
        if (withoutAuth.some((i) => i.kind === 'command-done')) return withoutAuth
        return [...withoutAuth, { kind: 'command-done', id: `done-${Date.now()}` }]
      })
      setBusy(true)
    }
    if (authPhase === 'denied') {
      setFeed((prev) => prev.filter((i) => i.kind !== 'auth'))
      setBusy(false)
    }
  }, [authPhase])

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms)
    timers.current.push(id)
  }

  const selectChat = (item: MacChatItem) => {
    setChatId(item.id)
    setFeed(baseFeedFor(item, t))
    setBusy(item.statusKey === 'active')
    setElapsed(item.statusKey === 'active' ? 18 : 0)
    setDraft('')
  }

  const send = () => {
    const text = draft.trim()
    if (!text || authPhase === 'pending') return
    setDraft('')
    setFeed((prev) => [
      ...prev.filter((i) => i.kind !== 'working'),
      { kind: 'user', id: `u-${Date.now()}`, text },
    ])
    setBusy(true)
    const reply = pickMacReply(text, locale)
    schedule(() => {
      setFeed((prev) => [
        ...prev,
        { kind: 'working', id: `w-${Date.now()}` },
      ])
    }, 220)
    schedule(() => {
      setFeed((prev) => [
        ...prev.filter((i) => i.kind !== 'working'),
        {
          kind: 'agent',
          id: `a-${Date.now()}`,
          text: reply,
          elapsed: `${Math.max(1, Math.floor(elapsed / 60))}m${String(elapsed % 60).padStart(2, '0')}s`,
        },
        ...(authPhase === 'approved' || authPhase === 'idle'
          ? ([{ kind: 'working', id: `w2-${Date.now()}` }] as FeedItem[])
          : []),
      ])
      setBusy(authPhase !== 'denied')
    }, 900)
  }

  const today = MAC_CHATS.filter((c) => c.group === 'today')
  const week = MAC_CHATS.filter((c) => c.group === 'week')

  return (
    <div className={`mac-app ${className}`.trim()}>
      <aside className="mac-app__sidebar">
        <header className="mac-app__side-top">
          <div className="mac-app__traffic" aria-hidden="true">
            <i className="is-close" />
            <i className="is-min" />
            <i className="is-max" />
          </div>
          <div className="mac-app__side-actions">
            <button type="button" className="mac-app__icon-btn" aria-label={t('mac.new')}>
              +
            </button>
            <button type="button" className="mac-app__icon-btn" aria-label={t('mac.sidebar')}>
              <svg viewBox="0 0 18 18" width="14" height="14" aria-hidden="true">
                <rect x="2.5" y="3" width="13" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
                <path d="M7 3v12" fill="none" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </button>
          </div>
        </header>

        <div className="mac-app__agents-head">
          <h2>Agents</h2>
        </div>

        <label className="mac-app__search">
          <span aria-hidden="true">⌕</span>
          <input type="search" placeholder={t('mac.search')} />
        </label>

        <div className="mac-app__groups">
          <button type="button" className="mac-app__groups-btn">
            {t('mac.allGroups')}
            <span aria-hidden="true">▾</span>
          </button>
          <button type="button" className="mac-app__icon-btn" aria-label={t('mac.settings')}>
            <svg viewBox="0 0 18 18" width="14" height="14" aria-hidden="true">
              <circle cx="9" cy="9" r="2.2" fill="none" stroke="currentColor" strokeWidth="1.4" />
              <path
                d="M9 2.4v1.6M9 14v1.6M2.4 9h1.6M14 9h1.6M4.1 4.1l1.1 1.1M12.8 12.8l1.1 1.1M13.9 4.1l-1.1 1.1M5.2 12.8l-1.1 1.1"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="mac-app__chats">
          <p className="mac-app__chat-label">{t('mac.today')}</p>
          <ul>
            {today.map((item) => (
              <ChatRow
                key={item.id}
                item={item}
                selected={item.id === chatId}
                onSelect={() => selectChat(item)}
                t={t}
                locale={locale}
              />
            ))}
          </ul>
          <p className="mac-app__chat-label">{t('mac.week')}</p>
          <ul>
            {week.map((item) => (
              <ChatRow
                key={item.id}
                item={item}
                selected={item.id === chatId}
                onSelect={() => selectChat(item)}
                t={t}
                locale={locale}
              />
            ))}
          </ul>
        </div>

        <footer className="mac-app__user">
          <span className="mac-app__user-avatar" aria-hidden="true">
            U
          </span>
          <span>{t('mac.user')}</span>
          <span className="mac-app__user-more" aria-hidden="true">
            ⋯
          </span>
        </footer>
      </aside>

      <main className="mac-app__main">
        <header className="mac-app__main-head">
          <div className="mac-app__identity">
            <OrbitAvatar color={chat.color} size={28} state={avatarState} />
            <strong>{t(chat.teamKey)}</strong>
            <span className="mac-app__pill mac-app__pill--engine">Codex</span>
            <span className={`mac-app__pill mac-app__pill--busy ${busy ? 'is-on' : ''}`}>
              {busy ? t('mac.busy') : t('mac.idleStatus')}
            </span>
          </div>
          <div className="mac-app__usage">
            <span>{t('mac.usage')}</span>
            <div className="mac-app__usage-bar" aria-hidden="true">
              <i style={{ width: '68%' }} />
            </div>
            <time className="mac-app__timer">{formatElapsed(elapsed)}</time>
          </div>
          <div className="mac-app__main-actions">
            <button type="button" className="mac-app__icon-btn" aria-label={t('mac.refresh')}>
              ↻
            </button>
            <button type="button" className="mac-app__icon-btn" aria-label={t('phone.more')}>
              ⋯
            </button>
          </div>
        </header>

        <div className="mac-app__feed" ref={feedRef}>
          {feed.map((item) => {
            if (item.kind === 'agent-intro') {
              return (
                <article key={item.id} className="mac-app__msg mac-app__msg--agent">
                  <div className="mac-app__msg-meta">
                    <OrbitAvatar color={chat.color} size={22} state={avatarState} />
                    <span>{t('mac.running')}</span>
                  </div>
                  <p>
                    {t('mac.intro').split('Optimization.tsx')[0]}
                    <a href="#devices">Optimization.tsx</a>
                    {t('mac.intro').split('Optimization.tsx')[1] ?? ''}
                  </p>
                  <code className="mac-app__commit">{t('mac.commit')}</code>
                </article>
              )
            }
            if (item.kind === 'user') {
              return (
                <div key={item.id} className="mac-app__msg mac-app__msg--user">
                  <span className="mac-app__me">{t('mac.me')}</span>
                  <div className="mac-app__bubble">
                    {item.withThumb ? <div className="mac-app__thumb" aria-hidden="true" /> : null}
                    <p>{item.text}</p>
                  </div>
                </div>
              )
            }
            if (item.kind === 'agent') {
              return (
                <article key={item.id} className="mac-app__msg mac-app__msg--agent">
                  <div className="mac-app__msg-meta">
                    <OrbitAvatar color={chat.color} size={22} state={avatarState} />
                    <strong>{t(chat.teamKey)}</strong>
                    <button type="button" className="mac-app__copy">
                      {t('mac.copy')}
                    </button>
                    <time>{item.elapsed}</time>
                  </div>
                  <p>{item.text}</p>
                </article>
              )
            }
            if (item.kind === 'working') {
              return (
                <div key={item.id} className="mac-app__working">
                  <OrbitAvatar color={chat.color} size={22} state={avatarState === 'idle' ? 'typing' : avatarState} />
                  <div>
                    <p>
                      {t('mac.working')}
                      {' '}
                      <time>{formatElapsed(elapsed)}</time>
                    </p>
                    <p className="mac-app__starting">
                      <i />
                      {t('mac.starting')}
                    </p>
                  </div>
                </div>
              )
            }
            if (item.kind === 'auth') {
              return (
                <div key={item.id} className="mac-app__auth-card" role="dialog" aria-label={t('auth.cardTitle')}>
                  <code className="mac-app__auth-cmd">{AUTH_COMMAND}</code>
                  <div className="mac-app__auth-tags">
                    <span className="mac-app__rule">static_rule</span>
                    <span className="mac-app__risk mac-app__risk--confirm">{t('auth.risk')}</span>
                  </div>
                  <div className="mac-app__auth-actions">
                    <button type="button" className="mac-app__deny" onClick={onDeny}>
                      {t('auth.deny')}
                    </button>
                    <button type="button" className="mac-app__allow" onClick={onAllow}>
                      {t('auth.allow')}
                    </button>
                  </div>
                </div>
              )
            }
            return (
              <div key={item.id} className="mac-app__cmd-done">
                <div className="mac-app__cmd-label">
                  <span>{t('mac.cmdDone')}</span>
                  <span className="mac-app__rule">static_rule</span>
                </div>
                <div className="mac-app__cmd-bar">
                  <span aria-hidden="true">▶</span>
                  <code>{AUTH_COMMAND}</code>
                  <span className="mac-app__safe">{t('auth.safeDone')}</span>
                </div>
              </div>
            )
          })}
        </div>

        <form
          className="mac-app__composer"
          onSubmit={(e) => {
            e.preventDefault()
            send()
          }}
        >
          <div className="mac-app__tools" aria-hidden="true">
            <button type="button">✦</button>
            <button type="button">☰</button>
            <button type="button">⇄</button>
          </div>
          <textarea
            className="mac-app__input"
            rows={2}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={t('mac.composerPh')}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault()
                send()
              }
            }}
          />
          <div className="mac-app__composer-bar">
            <button type="button" className="mac-app__plus" aria-label={t('mac.attach')}>
              +
            </button>
            <div className="mac-app__ctx" aria-label="上下文占用 68%">
              <svg viewBox="0 0 36 36" width="28" height="28" aria-hidden="true">
                <circle cx="18" cy="18" r="14" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="3" />
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  fill="none"
                  stroke="#6ee7a8"
                  strokeWidth="3"
                  strokeDasharray={`${0.68 * 88} 88`}
                  strokeLinecap="round"
                  transform="rotate(-90 18 18)"
                />
              </svg>
              <span>68%</span>
            </div>
            <span className="mac-app__hint">{t('mac.hintSend')}</span>
            <button type="button" className="mac-app__interrupt">
              {t('mac.interrupt')}
            </button>
            <button type="button" className="mac-app__stop" aria-label={t('mac.stop')}>
              <i />
              {t('mac.stop')}
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}

function ChatRow({
  item,
  selected,
  onSelect,
  t,
  locale,
}: {
  item: MacChatItem
  selected: boolean
  onSelect: () => void
  t: (key: string) => string
  locale: 'zh' | 'en'
}) {
  return (
    <li>
      <button
        type="button"
        className={`mac-app__chat ${selected ? 'is-selected' : ''}`}
        onClick={onSelect}
      >
        <OrbitAvatar color={item.color} size={26} state="idle" />
        <span className="mac-app__chat-body">
          <span className="mac-app__chat-title">{t(item.titleKey)}</span>
          <span className="mac-app__chat-status">
            <i className={item.statusKey === 'active' ? 'is-busy' : 'is-done'} />
            {t(item.teamKey)}
            {' · '}
            {statusLabel(item.statusKey, locale)}
          </span>
        </span>
      </button>
    </li>
  )
}

function baseFeed(t: (key: string) => string): FeedItem[] {
  return baseFeedFor(MAC_CHATS[0], t)
}

function baseFeedFor(chat: MacChatItem, t: (key: string) => string): FeedItem[] {
  if (chat.statusKey === 'done') {
    return [
      { kind: 'agent-intro', id: 'intro' },
      {
        kind: 'agent',
        id: 'done',
        text: t('mac.doneMsg'),
        elapsed: '0m42s',
      },
    ]
  }
  return [
    { kind: 'agent-intro', id: 'intro' },
    { kind: 'user', id: 'u1', text: t('mac.userHello') },
    {
      kind: 'agent',
      id: 'a1',
      text: t('mac.hello'),
      elapsed: '1m56s',
    },
    {
      kind: 'user',
      id: 'u2',
      text: t('mac.userReq'),
      withThumb: true,
    },
    { kind: 'working', id: 'w1' },
  ]
}

function formatElapsed(total: number) {
  if (total < 60) return `${total}s`
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m}m${String(s).padStart(2, '0')}s`
}
