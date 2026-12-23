import { useEffect, useRef, useState } from 'react'
import {
  AVATAR_META,
  avatarAssetUrl,
  normalizeAvatarState,
  resolveAvatarRole,
  type AvatarRole,
  type AvatarState,
} from './model'
import './avatar.css'

type OrbitInstance = {
  setState: (state: string) => unknown
  setHue: (hue: number) => unknown
  setSize: (size: number) => unknown
  setFacing: (facing: 'left' | 'right') => unknown
  lookAt: (x: number, y: number) => boolean
  resetLook: () => void
  destroy: () => void
}

type OrbitConstructor = {
  new (
    el: HTMLElement,
    options: {
      size?: number
      state?: string
      hue?: number
      detail?: boolean
      priority?: boolean
      asset?: string
      variant?: string
      facing?: 'left' | 'right'
    },
  ): OrbitInstance
  configure: (opts: { lite?: number; full?: number; freeze?: boolean }) => void
}

declare global {
  interface Window {
    OrbitAvatar?: OrbitConstructor
  }
}

let scriptPromise: Promise<OrbitConstructor> | null = null

function ensureOrbitStyles() {
  if (typeof document === 'undefined') return
  if (!document.querySelector('link[data-orbit-css]')) {
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = '/atolla-avatars/orbit.css'
    link.dataset.orbitCss = 'true'
    document.head.appendChild(link)
  }
}

function loadOrbitEngine(): Promise<OrbitConstructor> {
  if (typeof window === 'undefined') return Promise.reject(new Error('no window'))
  ensureOrbitStyles()
  if (window.OrbitAvatar) {
    window.OrbitAvatar.configure({ lite: 24, full: 2, freeze: false })
    return Promise.resolve(window.OrbitAvatar)
  }
  if (!scriptPromise) {
    scriptPromise = new Promise<OrbitConstructor>((resolve, reject) => {
      const existing = document.querySelector<HTMLScriptElement>('script[data-orbit-js], script[src="/atolla-avatars/orbit.js"]')
      if (existing && window.OrbitAvatar) {
        window.OrbitAvatar.configure({ lite: 24, full: 2, freeze: false })
        resolve(window.OrbitAvatar)
        return
      }
      const script = existing ?? document.createElement('script')
      script.src = '/atolla-avatars/orbit.js'
      script.async = true
      script.dataset.orbitJs = 'true'
      script.addEventListener(
        'load',
        () => {
          if (window.OrbitAvatar) {
            window.OrbitAvatar.configure({ lite: 24, full: 2, freeze: false })
            resolve(window.OrbitAvatar)
          } else {
            reject(new Error('OrbitAvatar failed to initialize'))
          }
        },
        { once: true },
      )
      script.addEventListener('error', () => reject(new Error('OrbitAvatar script load error')), { once: true })
      if (!existing) document.head.appendChild(script)
    })
  }
  return scriptPromise
}

export type OrbitAvatarProps = {
  role?: AvatarRole | string
  /** 兼容旧 color prop，自动映射到对应 Atolla Family 角色 */
  color?: string
  size?: number
  state?: AvatarState | string
  /** 是否启用完整 Canvas 2D 流体玻璃渲染（全局同时最多 2 个） */
  detail?: boolean
  priority?: boolean
  facing?: 'left' | 'right'
  hue?: number
  glow?: boolean
  gaze?: boolean
  className?: string
  'aria-label'?: string
}

/**
 * Atolla Family 灵动玻璃丝带头像组件。
 * 直接驱动 Atolla-beta 真实 shared/avatar/runtime/orbit.js 引擎，
 * 支持 full（Canvas 2D 流体）/ lite（SVG 光流）/ static 三档自动降级。
 */
export default function OrbitAvatar({
  role,
  color,
  size = 32,
  state = 'idle',
  detail = false,
  priority = true,
  facing = 'right',
  hue = 0,
  glow = false,
  gaze = false,
  className = '',
  'aria-label': ariaLabel,
}: OrbitAvatarProps) {
  const hostRef = useRef<HTMLSpanElement>(null)
  const instRef = useRef<OrbitInstance | null>(null)
  const [ready, setReady] = useState(false)

  const resolvedRole = resolveAvatarRole(role ?? color)
  const resolvedState = normalizeAvatarState(state)
  const px = Math.max(12, Math.min(512, Math.round(size)))
  const meta = AVATAR_META[resolvedRole]
  const asset = avatarAssetUrl(resolvedRole)

  const stateRef = useRef(resolvedState)
  const sizeRef = useRef(px)
  const hueRef = useRef(hue)
  const facingRef = useRef(facing)
  stateRef.current = resolvedState
  sizeRef.current = px
  hueRef.current = hue
  facingRef.current = facing

  useEffect(() => {
    let disposed = false
    const el = hostRef.current
    if (!el) return undefined

    loadOrbitEngine()
      .then((Engine) => {
        if (disposed || !hostRef.current) return
        Engine.configure({ lite: 24, full: 2, freeze: false })
        hostRef.current.replaceChildren()
        const inst = new Engine(hostRef.current, {
          variant: resolvedRole,
          asset,
          size: sizeRef.current,
          state: stateRef.current,
          hue: hueRef.current,
          facing: facingRef.current,
          detail,
          priority,
        })
        instRef.current = inst
        setReady(true)
      })
      .catch(() => {
        if (!disposed) setReady(false)
      })

    return () => {
      disposed = true
      instRef.current?.destroy()
      instRef.current = null
      setReady(false)
    }
  }, [resolvedRole, asset, detail, priority])

  useEffect(() => {
    instRef.current?.setState(resolvedState)
  }, [resolvedState])

  useEffect(() => {
    instRef.current?.setSize(px)
  }, [px])

  useEffect(() => {
    instRef.current?.setHue(hue)
  }, [hue])

  useEffect(() => {
    instRef.current?.setFacing(facing)
  }, [facing])

  useEffect(() => {
    if (!gaze) return undefined
    const onMove = (e: PointerEvent) => {
      instRef.current?.lookAt(e.clientX, e.clientY)
    }
    const onLeave = () => {
      instRef.current?.resetLook()
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [gaze])

  const classes = ['atolla-avatar', glow ? 'is-hero-glow' : '', className].filter(Boolean).join(' ')

  return (
    <span
      className={classes}
      style={{
        ['--size' as string]: `${px}px`,
        ['--avatar-glow' as string]: meta.glow,
        width: px,
        height: px,
      }}
      role={ariaLabel ? 'img' : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
      data-role={resolvedRole}
      data-state={resolvedState}
    >
      <span ref={hostRef} className="orbit" style={{ width: px, height: px }} />
      {!ready && (
        <img
          src={asset}
          alt=""
          className="atolla-avatar__fallback"
          style={{ position: 'absolute', inset: 0 }}
          width={px}
          height={px}
          decoding="async"
          draggable={false}
        />
      )}
    </span>
  )
}
