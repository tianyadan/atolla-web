import { useRef, useState } from 'react'
import LumiPortrait from '../avatar/LumiPortrait'
import { useI18n } from '../i18n/I18nProvider'
import { reviewLabels, type ReviewProps } from './commandReview'
import './phone.css'

type Panel = 'approval' | 'message'

function SystemStatus({ zh }: { zh: boolean }) {
  return <div className="phone-status" aria-hidden="true">
    <span>{zh ? '中国移动' : 'Mobile'}</span>
    <svg viewBox="0 0 72 16" fill="currentColor">
      <rect x="0" y="10" width="3.5" height="5" rx="1" />
      <rect x="5" y="7" width="3.5" height="8" rx="1" />
      <rect x="10" y="4" width="3.5" height="11" rx="1" />
      <rect x="15" y="1" width="3.5" height="14" rx="1" />
      <path d="M22 5a14.4 14.4 0 0 1 20 0l-2 2.2a11.5 11.5 0 0 0-16 0Zm3.4 3.8a9.5 9.5 0 0 1 13.2 0l-2.1 2.3a6.6 6.6 0 0 0-9 0ZM29 12.6a4.5 4.5 0 0 1 6 0l-3 3.2Z" />
      <rect x="46" y="2" width="23" height="12" rx="3.6" fill="none" stroke="currentColor" opacity=".65" />
      <rect x="47.5" y="3.4" width="18" height="9.2" rx="2.2" />
      <path d="M70.5 5.9q3 2.1 0 4.2Z" opacity=".75" />
    </svg>
  </div>
}

function LockShortcuts() {
  return <div className="lock-shortcuts" aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="currentColor">
      <rect x="7" y="1" width="10" height="2" rx="1" />
      <path fillRule="evenodd" d="M7 4h10v2c0 2-2 2.6-2 5v10a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2V11c0-2.4-2-3-2-5Zm5 7a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 1 0 0-3.2Z" />
    </svg>
    <svg viewBox="0 0 24 24" fill="currentColor">
      <path fillRule="evenodd" d="M3 6h3l1.5-2.2A2 2 0 0 1 9 3h6a2 2 0 0 1 1.5.8L18 6h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Zm9 2a4.8 4.8 0 1 0 0 9.6A4.8 4.8 0 1 0 12 8Zm7-.5a1 1 0 1 0 0 2 1 1 0 1 0 0-2Z" />
      <circle cx="12" cy="12.8" r="3.15" />
    </svg>
  </div>
}

function CommandDecision({ task, status, onReview }: ReviewProps) {
  const { locale } = useI18n()
  const zh = locale === 'zh'
  const pending = status === 'pending'
  return <>
    <div className="mobile-command">
      <span>{zh ? '我的 Mac · Cursor' : 'My Mac · Cursor'}</span>
      <code>{task.command}</code>
    </div>
    <p className="review-description" role="status">
      {pending ? task[locale].verify : status === 'approved' ? task[locale].result :
        zh ? '命令未执行，之前的改动已保留。' : 'Command skipped. Earlier changes are intact.'}
    </p>
    {pending ? <div className="review-decisions">
      <button type="button" onClick={() => onReview('deny')}>{zh ? '拒绝' : 'Decline'}</button>
      <button type="button" onClick={() => onReview('allow')}>{zh ? '允许一次' : 'Allow once'}</button>
    </div> : <button type="button" className="phone-replay" onClick={() => onReview('replay')}>
      {zh ? '重新演示' : 'Try again'}
    </button>}
  </>
}

export default function ApprovalPhone(props: ReviewProps) {
  const { task, status } = props
  const { locale } = useI18n()
  const zh = locale === 'zh'
  const [date] = useState(() => new Date())
  const [panel, setPanel] = useState<Panel | null>(null)
  const island = useRef<HTMLButtonElement>(null)
  const expanded = panel !== null
  const message = panel === 'message'
  const label = reviewLabels[locale][status]
  const summary = status === 'pending'
    ? (zh ? 'Purr 已完成修改，等你审批后继续。' : 'Purr finished the changes. Ready for review.')
    : status === 'approved' ? task[locale].result
      : (zh ? '已收到拒绝请求，本次命令没有执行。' : 'Request declined. The command did not run.')
  const title = message ? 'Echo · Leader' : 'Prism · ' + label

  // 灵动岛和锁屏通知只是同一任务的两个入口。查看消息、关闭面板都不应产生审批动作。
  function showPanel(next: Panel | null) {
    setPanel(next)
    island.current?.focus({ preventScroll: true })
  }

  return <div className="phone-scene" id="authorize">
    <div className="phone-body" onKeyDown={event => {
      if (event.key === 'Escape' && expanded) showPanel(null)
    }}>
      <div className="phone-keys" aria-hidden="true"><i /><i /><i /><i /></div>
      <div className="phone-display" data-panel={panel ?? 'compact'}>
        <SystemStatus zh={zh} />
        <div className="lock-clock" aria-hidden="true">
          <span>{date.toLocaleDateString(zh ? 'zh-CN' : 'en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</span>
          <strong>9:41</strong>
        </div>
        <div className="phone-island">
          <button className="live-island" ref={island} type="button" aria-controls="live-detail" aria-expanded={expanded}
            aria-label={expanded ? (zh ? '收起灵动岛' : 'Collapse Dynamic Island') :
              (zh ? '打开灵动岛，查看命令审批' : 'Open Dynamic Island to review command')}
            onClick={() => showPanel(expanded ? null : 'approval')}>
            <LumiPortrait role={message ? 'echo' : 'prism'} />
            <span>{title}</span>
            <svg className="island-chevron" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="m3 10 5-5 5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="island-signal" aria-hidden="true">{status === 'approved' ? '✓' : status === 'declined' ? '×' : '!'}</span>
          </button>
          <div id="live-detail" hidden={!expanded}>
            {message ? <div className="island-message">
              <strong>{task[locale].prompt}</strong>
              <p>{summary}</p>
              <button type="button" onClick={() => showPanel('approval')}>
                {zh ? '查看命令详情' : 'View command'}
              </button>
            </div> : <CommandDecision {...props} />}
          </div>
        </div>
        <div className="lock-notices">
          <button type="button" className="lock-notice command-notice" aria-expanded={panel === 'approval'}
            aria-controls="live-detail" onClick={() => showPanel('approval')}>
            <span className="notice-icon"><LumiPortrait role="prism" /><img src="/atolla-nav-mark.png" width="16" height="16" alt="" /></span>
            <span className="notice-copy">
              <strong>Prism <span className="signal" /> {label}</strong>
              <code>{task.command}</code>
              <span>{zh ? '来自我的 Mac' : 'From my Mac'}</span>
            </span>
            <span className="notice-action">{zh ? '查看' : 'View'}</span>
          </button>
          <button type="button" className="lock-notice message-notice" aria-expanded={message}
            aria-controls="live-detail" onClick={() => showPanel('message')}>
            <span className="notice-icon"><LumiPortrait role="echo" /><img src="/atolla-nav-mark.png" width="16" height="16" alt="" /></span>
            <span className="notice-copy">
              <strong>Echo · Leader <small>{zh ? '刚刚' : 'now'}</small></strong>
              <span>{summary}</span>
            </span>
          </button>
        </div>
        <LockShortcuts />
      </div>
    </div>
    <small>{zh ? '轻点灵动岛或通知体验审批。演示不会执行真实命令。' :
      'Tap the island or a notification to try it. No commands run.'}</small>
  </div>
}
