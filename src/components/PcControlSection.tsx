import { useState } from 'react'
import OrbitAvatar from '../avatar/OrbitAvatar'
import { useI18n } from '../i18n/I18nProvider'
import './PcControlSection.css'

type ConnMode = 'same-relay' | 'public-url'
type FlowAction = 'dispatch' | 'approve' | 'revoke'

function LaptopGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3.5" y="4.5" width="17" height="11.5" rx="1.8" />
      <path d="M1.8 19.2h20.4" />
    </svg>
  )
}

function WorkstationGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3.5" width="18" height="12" rx="2" />
      <path d="M8.5 19.5h7M12 15.5v4" />
    </svg>
  )
}

function KeyGlyph() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="7.5" cy="14.5" r="4" />
      <path d="M10.4 11.6 20 2m-3 3 2.5 2.5M14.5 7.5 17 10" />
    </svg>
  )
}

function LockGlyph() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="5" y="10.5" width="14" height="10" rx="2" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
    </svg>
  )
}

function ShieldGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3 4.5 6.2v5.4c0 4.8 3.2 8.2 7.5 9.4 4.3-1.2 7.5-4.6 7.5-9.4V6.2Z" />
      <path d="m9 12.2 2 2 4-4.2" />
    </svg>
  )
}

function CheckGlyph() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  )
}

/** PC 控制 PC：Token 授权跨机调度 Agent 交互演示 */
export default function PcControlSection() {
  const { t } = useI18n()
  const [mode, setMode] = useState<ConnMode>('same-relay')
  const [action, setAction] = useState<FlowAction>('dispatch')

  const isRevoked = action === 'revoke'
  const isApprove = action === 'approve'

  const highlights = [1, 2, 3, 4].map((n) => ({
    title: t(`pc.card${n}.title`),
    body: t(`pc.card${n}.body`),
  }))

  return (
    <div className="pc2pc">
      <div className="pc2pc__controls">
        <div className="pc2pc__segmented" role="tablist" aria-label={t('pc.modeLabel')}>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'same-relay'}
            className={mode === 'same-relay' ? 'is-active' : undefined}
            onClick={() => setMode('same-relay')}
          >
            {t('pc.mode.same')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'public-url'}
            className={mode === 'public-url' ? 'is-active' : undefined}
            onClick={() => setMode('public-url')}
          >
            {t('pc.mode.public')}
          </button>
        </div>

        <div className="pc2pc__actions" role="group" aria-label={t('pc.actionLabel')}>
          {(['dispatch', 'approve', 'revoke'] as FlowAction[]).map((item) => (
            <button
              key={item}
              type="button"
              className={`pc2pc__action-btn pc2pc__action-btn--${item} ${action === item ? 'is-active' : ''}`}
              aria-pressed={action === item}
              onClick={() => setAction(item)}
            >
              {t(`pc.action.${item}`)}
            </button>
          ))}
        </div>
      </div>

      <div className={`pc2pc__stage is-${action}`}>
        {/* PC A: Controller */}
        <article className="pc2pc__device pc2pc__device--a">
          <header className="pc2pc__device-head">
            <span className="pc2pc__device-icon"><LaptopGlyph /></span>
            <div className="pc2pc__device-meta">
              <strong>{t('pc.deviceA.name')}</strong>
              <span>{t('pc.deviceA.role')}</span>
            </div>
            <span className={`pc2pc__remote-pill ${isRevoked ? 'is-off' : ''}`}>
              <i className="pc2pc__dot" />
              {isRevoked ? t('pc.deviceA.disconnected') : t('pc.deviceA.remoteTag')}
            </span>
          </header>

          <div className="pc2pc__console">
            <div className="pc2pc__console-bar">
              <span>{mode === 'same-relay' ? t('pc.path.sameShort') : t('pc.path.publicShort')}</span>
              <code>{mode === 'same-relay' ? 'owner/devices' : 'https://relay.example.com'}</code>
            </div>

            <div className="pc2pc__prompt">
              <span className="pc2pc__prompt-tag">
                {action === 'dispatch' && t('pc.prompt.tagDispatch')}
                {action === 'approve' && t('pc.prompt.tagApprove')}
                {action === 'revoke' && t('pc.prompt.tagRevoke')}
              </span>
              <p>
                {action === 'dispatch' && t('pc.prompt.dispatch')}
                {action === 'approve' && t('pc.prompt.approve')}
                {action === 'revoke' && t('pc.prompt.revoke')}
              </p>
            </div>

            <div className="pc2pc__device-foot">
              <span className="pc2pc__chip">
                <LockGlyph />
                {t('pc.deviceA.safeStorage')}
              </span>
              <span className="pc2pc__chip pc2pc__chip--subtle">
                {t('pc.deviceA.localSafe')}
              </span>
            </div>
          </div>
        </article>

        {/* Center Token Bridge */}
        <div className={`pc2pc__bridge ${isRevoked ? 'is-revoked' : ''}`} aria-hidden="true">
          <div className="pc2pc__line pc2pc__line--left">
            <i />
            <i />
          </div>

          <div className="pc2pc__token-card">
            <div className="pc2pc__token-head">
              <span className="pc2pc__token-icon"><KeyGlyph /></span>
              <strong>{isRevoked ? t('pc.bridge.revoked') : t('pc.bridge.title')}</strong>
            </div>
            <code className="pc2pc__token-code">
              {isRevoked ? 'event: revoked · SSE closed' : 'Bearer ••••••••••••••••9k2m'}
            </code>
            <div className="pc2pc__token-badges">
              <span>{t('pc.bridge.sha256')}</span>
              <span className={isApprove ? 'is-highlight' : isRevoked ? 'is-danger' : 'is-live'}>
                {isApprove && t('pc.bridge.noLease')}
                {isRevoked && t('pc.bridge.released')}
                {action === 'dispatch' && t('pc.bridge.lease')}
              </span>
            </div>
          </div>

          <div className="pc2pc__line pc2pc__line--right">
            <i />
            <i />
          </div>
        </div>

        {/* PC B: Controlled Workstation */}
        <article className="pc2pc__device pc2pc__device--b">
          <header className="pc2pc__device-head">
            <span className="pc2pc__device-icon pc2pc__device-icon--b"><WorkstationGlyph /></span>
            <div className="pc2pc__device-meta">
              <strong>{t('pc.deviceB.name')}</strong>
              <span>{t('pc.deviceB.role')}</span>
            </div>
            <span className="pc2pc__online-pill">
              <i className="pc2pc__dot pc2pc__dot--green" />
              {t('pc.deviceB.online')}
            </span>
          </header>

          <ul className="pc2pc__agents">
            <li className={`pc2pc__agent ${isRevoked ? '' : 'is-controlled'} ${isApprove ? 'is-approve' : ''}`}>
              <OrbitAvatar role="echo" state={isRevoked ? 'idle' : isApprove ? 'waiting' : 'working'} size={36} />
              <div className="pc2pc__agent-info">
                <div className="pc2pc__agent-name">
                  <strong>{t('pc.agent.backend')}</strong>
                  <span className="pc2pc__scope-tag pc2pc__scope-tag--granted">
                    {isRevoked ? t('pc.agent.released') : t('pc.agent.granted')}
                  </span>
                </div>
                <small>
                  {action === 'dispatch' && t('pc.agent.backendWorking')}
                  {action === 'approve' && t('pc.agent.backendApprove')}
                  {action === 'revoke' && t('pc.agent.backendReleased')}
                </small>
              </div>
              {!isRevoked ? (
                <span className="pc2pc__lock-badge" title={t('pc.agent.readOnly')}>
                  <LockGlyph />
                  {t('pc.agent.readOnly')}
                </span>
              ) : (
                <span className="pc2pc__free-badge">
                  <CheckGlyph />
                  {t('pc.agent.localReady')}
                </span>
              )}
            </li>

            <li className="pc2pc__agent">
              <OrbitAvatar role="bloom" state="idle" size={36} />
              <div className="pc2pc__agent-info">
                <div className="pc2pc__agent-name">
                  <strong>{t('pc.agent.frontend')}</strong>
                  <span className="pc2pc__scope-tag">{t('pc.agent.outOfScope')}</span>
                </div>
                <small>{t('pc.agent.frontendNote')}</small>
              </div>
            </li>

            <li className="pc2pc__agent">
              <OrbitAvatar role="orbit" state="idle" size={36} />
              <div className="pc2pc__agent-info">
                <div className="pc2pc__agent-name">
                  <strong>Leader</strong>
                  <span className="pc2pc__scope-tag pc2pc__scope-tag--leader">
                    <ShieldGlyph />
                    {t('pc.agent.leaderLocked')}
                  </span>
                </div>
                <small>{t('pc.agent.leaderNote')}</small>
              </div>
            </li>
          </ul>
        </article>
      </div>

      <p className="pc2pc__caption" role="status">
        {mode === 'same-relay' ? t('pc.caption.same') : t('pc.caption.public')}
        {' · '}
        {t(`pc.caption.${action}`)}
      </p>

      <ul className="pc2pc__grid">
        {highlights.map((item, idx) => (
          <li key={item.title} className="pc2pc__card">
            <span className="pc2pc__card-num">0{idx + 1}</span>
            <h3>{item.title}</h3>
            <p>{item.body}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
