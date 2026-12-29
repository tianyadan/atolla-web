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
  canLook: () => boolean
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
  expressionFor: (variant: AvatarRole, state: AvatarState) => [string, string]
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
  if (scriptPromise) return scriptPromise
  ensureOrbitStyles()
  // 同一页只设置一次全局预算。切换角色或滚入新区域时复用引擎，避免让所有头像重新调度。
  scriptPromise = new Promise<OrbitConstructor>((resolve, reject) => {
    const initialize = () => {
      const engine = window.OrbitAvatar
      if (!engine) {
        reject(new Error('OrbitAvatar failed to initialize'))
        return
      }
      engine.configure({ lite: 24, full: 2, freeze: false })
      resolve(engine)
    }
    if (window.OrbitAvatar) {
      initialize()
      return
    }
    const existing = document.querySelector<HTMLScriptElement>('script[data-orbit-js], script[src="/atolla-avatars/orbit.js"]')
    const script = existing ?? document.createElement('script')
    script.addEventListener('load', initialize, { once: true })
    script.addEventListener('error', () => reject(new Error('OrbitAvatar script load error')), { once: true })
    if (!existing) {
      script.src = '/atolla-avatars/orbit.js'
      script.async = true
      script.dataset.orbitJs = 'true'
      document.head.appendChild(script)
    }
  })
  return scriptPromise
}

export type OrbitAvatarProps = {
  role?: AvatarRole | string
  /** 兼容旧 color prop，自动映射到对应 Lumi 角色 */
  color?: string
  size?: number
  /** 展示区占满父盒子，渲染分辨率继续由 size 约束。 */
  fluid?: boolean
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
 * Lumi 灵动玻璃丝带头像组件。
 * 使用官网的 Orbit 运行时，支持完整流体、轻量光流和静态三档。
 */
export default function OrbitAvatar({
  role,
  color,
  size = 32,
  fluid = false,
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

  // 脚本异步载入期间表情可能已经切换。只保留最近一次提交的参数，避免中断渲染污染实例。
  const options = useRef({ size: px, state: resolvedState, hue, facing })
  useEffect(() => {
    options.current = { size: px, state: resolvedState, hue, facing }
  }, [px, resolvedState, hue, facing])

  useEffect(() => {
    let disposed = false
    const el = hostRef.current
    if (!el) return undefined

    loadOrbitEngine()
      .then((Engine) => {
        if (disposed || !hostRef.current) return
        hostRef.current.replaceChildren()
        const inst = new Engine(hostRef.current, {
          variant: resolvedRole,
          asset,
          ...options.current,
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
    let frame: number | null = null
    let pointerX = 0
    let pointerY = 0
    // 高刷鼠标一次刷新内可能产生多次事件，只在绘制前按最新坐标读取一次布局。
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || !instRef.current?.canLook()) return
      pointerX = event.clientX
      pointerY = event.clientY
      if (frame !== null) return
      frame = window.requestAnimationFrame(() => {
        frame = null
        instRef.current?.lookAt(pointerX, pointerY)
      })
    }
    const cancelMove = () => {
      if (frame !== null) window.cancelAnimationFrame(frame)
      frame = null
    }
    const onLeave = () => {
      cancelMove()
      instRef.current?.resetLook()
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      cancelMove()
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [gaze, resolvedRole])

  const displaySize = fluid ? '100%' : px
  const classes = ['atolla-avatar', glow ? 'is-hero-glow' : '', className].filter(Boolean).join(' ')

  return (
    <span
      className={classes}
      style={{
        ['--size' as string]: `${px}px`,
        ['--avatar-glow' as string]: meta.glow,
        width: displaySize,
        height: displaySize,
      }}
      role={ariaLabel ? 'img' : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
      data-role={resolvedRole}
      data-state={resolvedState}
    >
      <span ref={hostRef} className="orbit" style={{ width: displaySize, height: displaySize }} />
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
