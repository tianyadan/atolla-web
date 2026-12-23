import { useEffect, useState } from 'react'
import OrbitAvatar from '../avatar/OrbitAvatar'
import { AVATAR_META, AVATAR_ROLES, AVATAR_STATES, type AvatarRole, type AvatarState } from '../avatar/model'
import { useI18n } from '../i18n/I18nProvider'
import TiltSurface from './TiltSurface'

/** Atolla Family 16 款灵动玻璃丝带角色互动展台 */
export default function AvatarShowcase() {
  const { t, locale } = useI18n()
  const [role, setRole] = useState<AvatarRole>('orbit')
  const [state, setState] = useState<AvatarState>('working')
  const [autoCycle, setAutoCycle] = useState(true)

  useEffect(() => {
    if (!autoCycle) return undefined
    const timer = window.setInterval(() => {
      setState((current) => {
        const idx = AVATAR_STATES.indexOf(current)
        return AVATAR_STATES[(idx + 1) % AVATAR_STATES.length]
      })
    }, 2400)
    return () => window.clearInterval(timer)
  }, [autoCycle])

  const meta = AVATAR_META[role]
  const roleLabel = locale === 'zh' ? `${meta.zh} · ${meta.en}` : meta.en

  return (
    <div
      className="avatar-showcase"
      style={{
        ['--showcase-accent' as string]: meta.accent,
        ['--showcase-glow' as string]: meta.glow,
      }}
    >
      <div className="avatar-showcase__stage">
        <TiltSurface className="avatar-showcase__hero-card" maxTilt={7}>
          <div className="avatar-showcase__aura" aria-hidden="true" />
          <div className="avatar-showcase__pedestal-ring" aria-hidden="true" />
          <OrbitAvatar
            role={role}
            size={150}
            state={state}
            detail
            priority
            gaze
            glow
            aria-label={roleLabel}
          />
          <div className="avatar-showcase__hero-info">
            <p className="avatar-showcase__hero-name">{roleLabel}</p>
            <p className="avatar-showcase__hero-meta">
              <span className={`avatar-showcase__dot is-${state}`} aria-hidden="true" />
              {t(`avatars.state.${state}`)}
              <span className="avatar-showcase__sep">·</span>
              <span className="avatar-showcase__tier">
                {role === 'orbit' ? 'Orbit 2.0' : 'Atolla Family'}
              </span>
            </p>
          </div>
        </TiltSurface>
      </div>

      <div className="avatar-showcase__states" role="tablist" aria-label={t('avatars.states')}>
        {AVATAR_STATES.map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={state === id}
            className={state === id ? 'is-active' : undefined}
            onClick={() => {
              setAutoCycle(false)
              setState(id)
            }}
          >
            {t(`avatars.state.${id}`)}
          </button>
        ))}
        <button
          type="button"
          className={autoCycle ? 'is-active avatar-showcase__cycle' : 'avatar-showcase__cycle'}
          onClick={() => setAutoCycle(true)}
        >
          {t('avatars.cycle')}
        </button>
      </div>

      <ul className="avatar-showcase__grid" aria-label={t('avatars.colors')}>
        {AVATAR_ROLES.map((r) => {
          const item = AVATAR_META[r]
          const isSelected = role === r
          return (
            <li key={r}>
              <button
                type="button"
                className={isSelected ? 'is-active' : undefined}
                style={{ ['--card-accent' as string]: item.accent, ['--card-glow' as string]: item.glow }}
                onClick={() => setRole(r)}
                aria-pressed={isSelected}
              >
                <OrbitAvatar role={r} size={58} state={isSelected ? state : 'idle'} priority={isSelected} />
                <span className="avatar-showcase__card-name">{locale === 'zh' ? item.zh : item.en}</span>
                <span className="avatar-showcase__card-id">{item.en}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
