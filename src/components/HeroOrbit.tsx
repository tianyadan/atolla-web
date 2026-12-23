import { useEffect, useRef, useState } from 'react'
import OrbitAvatar from '../avatar/OrbitAvatar'
import { AVATAR_META, prefersReducedMotion, type AvatarRole, type AvatarState } from '../avatar/model'
import { useScrollProgress } from '../hooks/useScrollProgress'
import { useI18n } from '../i18n/I18nProvider'

type HeroOrbitProps = {
  size?: number
}

const SATELLITES: { role: AvatarRole; state: AvatarState; cls: string; size: number }[] = [
  { role: 'echo', state: 'thinking', cls: 'hero-orbit__sat--a', size: 58 },
  { role: 'spark', state: 'working', cls: 'hero-orbit__sat--b', size: 54 },
  { role: 'prism', state: 'replying', cls: 'hero-orbit__sat--c', size: 50 },
]

const HERO_STATES: AvatarState[] = ['idle', 'thinking', 'working', 'replying', 'success']

/**
 * 首屏主视觉：Orbit 2.0 流体玻璃丝带主核（full Canvas 2D）+ 三枚协同卫星角色。
 * 支持鼠标眼神跟随、轨道光环呼吸、状态切换与滚动视差。
 */
export default function HeroOrbit({ size = 210 }: HeroOrbitProps) {
  const { t } = useI18n()
  const wrapRef = useRef<HTMLDivElement>(null)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [reduced, setReduced] = useState(false)
  const [canHover, setCanHover] = useState(false)
  const [activeState, setActiveState] = useState<AvatarState>('working')
  const [userPicked, setUserPicked] = useState(false)
  const [heroRole, setHeroRole] = useState<AvatarRole>('orbit')
  const progress = useScrollProgress(wrapRef)

  useEffect(() => {
    setReduced(prefersReducedMotion())
    const hoverMq = window.matchMedia('(hover: hover) and (pointer: fine)')
    const update = () => setCanHover(hoverMq.matches)
    update()
    hoverMq.addEventListener?.('change', update)
    return () => hoverMq.removeEventListener?.('change', update)
  }, [])

  // 未手动锁定时，轻柔轮播核心状态以展示灵动动画表达
  useEffect(() => {
    if (reduced || userPicked) return undefined
    const timer = window.setInterval(() => {
      setActiveState((cur) => {
        const i = HERO_STATES.indexOf(cur)
        return HERO_STATES[(i + 1) % HERO_STATES.length]
      })
    }, 3400)
    return () => window.clearInterval(timer)
  }, [reduced, userPicked])

  useEffect(() => {
    if (!canHover || reduced) return undefined
    const onMove = (event: PointerEvent) => {
      const el = wrapRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const dx = (event.clientX - cx) / Math.max(rect.width, 1)
      const dy = (event.clientY - cy) / Math.max(rect.height, 1)
      setOffset({
        x: Math.max(-1, Math.min(1, dx)) * 12,
        y: Math.max(-1, Math.min(1, dy)) * 10,
      })
    }
    const onLeave = () => setOffset({ x: 0, y: 0 })
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [canHover, reduced])

  const parallaxY = reduced ? 0 : (progress - 0.35) * -28
  const meta = AVATAR_META[heroRole]

  return (
    <div
      ref={wrapRef}
      className="hero-orbit"
      style={{
        ['--hero-accent' as string]: meta.accent,
        ['--hero-glow' as string]: meta.glow,
      }}
    >
      <div
        className="hero-orbit__stage"
        style={{
          transform: `translate3d(${offset.x}px, ${offset.y + parallaxY}px, 0)`,
        }}
      >
        <div className="hero-orbit__halo" aria-hidden="true" />
        <svg className="hero-orbit__rings" viewBox="0 0 360 360" fill="none" aria-hidden="true">
          <ellipse cx="180" cy="180" rx="158" ry="158" stroke="rgba(162, 178, 255, 0.12)" strokeDasharray="3 8" />
          <ellipse
            cx="180"
            cy="180"
            rx="132"
            ry="88"
            transform="rotate(-18 180 180)"
            stroke="url(#heroRingA)"
            strokeWidth="1.2"
          />
          <ellipse
            cx="180"
            cy="180"
            rx="144"
            ry="76"
            transform="rotate(24 180 180)"
            stroke="url(#heroRingB)"
            strokeWidth="1"
          />
          <defs>
            <linearGradient id="heroRingA" x1="48" y1="120" x2="312" y2="240" gradientUnits="userSpaceOnUse">
              <stop stopColor="rgba(142,167,255,0)" />
              <stop offset="0.35" stopColor="rgba(158,139,255,0.55)" />
              <stop offset="0.65" stopColor="rgba(124,201,255,0.45)" />
              <stop offset="1" stopColor="rgba(124,201,255,0)" />
            </linearGradient>
            <linearGradient id="heroRingB" x1="36" y1="220" x2="324" y2="140" gradientUnits="userSpaceOnUse">
              <stop stopColor="rgba(244,140,197,0)" />
              <stop offset="0.48" stopColor="rgba(190,150,255,0.38)" />
              <stop offset="1" stopColor="rgba(255,182,92,0)" />
            </linearGradient>
          </defs>
        </svg>

        <div className="hero-orbit__core">
          <OrbitAvatar
            role={heroRole}
            size={size}
            state={activeState}
            detail
            priority
            gaze
            glow
            aria-label="Atolla Orbit 2.0"
          />
        </div>

        {SATELLITES.map((sat) => (
          <button
            key={sat.role}
            type="button"
            className={`hero-orbit__sat ${sat.cls} ${heroRole === sat.role ? 'is-selected' : ''}`}
            onClick={() => setHeroRole(sat.role === heroRole ? 'orbit' : sat.role)}
            aria-label={`${AVATAR_META[sat.role].en}`}
            title={AVATAR_META[sat.role].en}
          >
            <OrbitAvatar role={sat.role} size={sat.size} state={sat.state} priority />
          </button>
        ))}
      </div>

      <div className="hero-orbit__bar" role="tablist" aria-label={t('avatars.states')}>
        <span className="hero-orbit__badge">
          <i aria-hidden="true" />
          {meta.en} · {t(`avatars.state.${activeState}`)}
        </span>
        <div className="hero-orbit__pills">
          {HERO_STATES.map((st) => (
            <button
              key={st}
              type="button"
              role="tab"
              aria-selected={activeState === st}
              className={activeState === st ? 'is-active' : undefined}
              onClick={() => {
                setUserPicked(true)
                setActiveState(st)
              }}
            >
              {t(`avatars.state.${st}`)}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
