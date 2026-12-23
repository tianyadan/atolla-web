/** Atolla Family 灵动玻璃丝带角色模型（同步自 Atolla-beta/shared/avatar/model.mjs） */

export type AvatarRole =
  | 'orbit'
  | 'bloom'
  | 'echo'
  | 'prism'
  | 'spark'
  | 'dream'
  | 'crown'
  | 'sprout'
  | 'nova'
  | 'purr'
  | 'luna'
  | 'tide'
  | 'ember'
  | 'oasis'
  | 'frost'
  | 'aegis'

export type AvatarState =
  | 'idle'
  | 'thinking'
  | 'working'
  | 'replying'
  | 'waiting'
  | 'success'
  | 'error'
  | 'offline'

export const AVATAR_ROLES: readonly AvatarRole[] = [
  'orbit',
  'bloom',
  'echo',
  'prism',
  'spark',
  'dream',
  'crown',
  'sprout',
  'nova',
  'purr',
  'luna',
  'tide',
  'ember',
  'oasis',
  'frost',
  'aegis',
]

export const AVATAR_STATES: readonly AvatarState[] = [
  'idle',
  'thinking',
  'working',
  'replying',
  'waiting',
  'success',
  'error',
  'offline',
]

export type AvatarRoleMeta = {
  id: AvatarRole
  zh: string
  en: string
  accent: string
  glow: string
}

export const AVATAR_META: Record<AvatarRole, AvatarRoleMeta> = {
  orbit: { id: 'orbit', zh: '星轨', en: 'Orbit', accent: '#9e8bff', glow: 'rgba(142, 110, 255, 0.42)' },
  bloom: { id: 'bloom', zh: '绯瓣', en: 'Bloom', accent: '#f48cc5', glow: 'rgba(244, 140, 197, 0.4)' },
  echo: { id: 'echo', zh: '回声', en: 'Echo', accent: '#62b6ff', glow: 'rgba(98, 182, 255, 0.42)' },
  prism: { id: 'prism', zh: '棱镜', en: 'Prism', accent: '#5fdac0', glow: 'rgba(95, 218, 192, 0.4)' },
  spark: { id: 'spark', zh: '曜火', en: 'Spark', accent: '#ffb65c', glow: 'rgba(255, 182, 92, 0.42)' },
  dream: { id: 'dream', zh: '幻梦', en: 'Dream', accent: '#83adff', glow: 'rgba(131, 173, 255, 0.4)' },
  crown: { id: 'crown', zh: '晶冠', en: 'Crown', accent: '#ebd09a', glow: 'rgba(235, 208, 154, 0.4)' },
  sprout: { id: 'sprout', zh: '初芽', en: 'Sprout', accent: '#9be06c', glow: 'rgba(155, 224, 108, 0.38)' },
  nova: { id: 'nova', zh: '星芒', en: 'Nova', accent: '#ff8a75', glow: 'rgba(255, 138, 117, 0.42)' },
  purr: { id: 'purr', zh: '灵猫', en: 'Purr', accent: '#79c2ff', glow: 'rgba(121, 194, 255, 0.4)' },
  luna: { id: 'luna', zh: '月灵', en: 'Luna', accent: '#a79dff', glow: 'rgba(167, 157, 255, 0.42)' },
  tide: { id: 'tide', zh: '海螺', en: 'Tide', accent: '#4cb9ff', glow: 'rgba(76, 185, 255, 0.4)' },
  ember: { id: 'ember', zh: '焰灵', en: 'Ember', accent: '#ff9061', glow: 'rgba(255, 144, 97, 0.42)' },
  oasis: { id: 'oasis', zh: '叠界', en: 'Oasis', accent: '#d8b4fe', glow: 'rgba(216, 180, 254, 0.4)' },
  frost: { id: 'frost', zh: '霜晶', en: 'Frost', accent: '#99cbff', glow: 'rgba(153, 203, 255, 0.4)' },
  aegis: { id: 'aegis', zh: '灵盾', en: 'Aegis', accent: '#9ec4eb', glow: 'rgba(158, 196, 235, 0.4)' },
}

const COLOR_TO_ROLE: Record<string, AvatarRole> = {
  purple: 'orbit',
  pink: 'bloom',
  red: 'nova',
  coral: 'ember',
  blue: 'echo',
  cyan: 'tide',
  green: 'prism',
  teal: 'aegis',
  lime: 'sprout',
  orange: 'spark',
  yellow: 'crown',
  sky: 'dream',
}

export function resolveAvatarRole(input?: string | null): AvatarRole {
  const key = String(input ?? '').trim().toLowerCase()
  if ((AVATAR_ROLES as readonly string[]).includes(key)) return key as AvatarRole
  return COLOR_TO_ROLE[key] ?? 'orbit'
}

export function normalizeAvatarState(state?: string | null): AvatarState {
  const key = String(state ?? '').trim().toLowerCase()
  if ((AVATAR_STATES as readonly string[]).includes(key)) return key as AvatarState
  switch (key) {
    case 'typing':
      return 'replying'
    case 'ponder':
      return 'thinking'
    case 'coding':
    case 'running':
      return 'working'
    case 'alert':
    case 'approval':
      return 'waiting'
    case 'celebrate':
    case 'completed':
    case 'done':
      return 'success'
    case 'sleep':
      return 'offline'
    default:
      return 'idle'
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function avatarAssetUrl(role: AvatarRole): string {
  return `/atolla-avatars/assets/${role}.webp`
}

export function avatarColorForIndex(index: number): AvatarRole {
  return AVATAR_ROLES[Math.abs(index) % AVATAR_ROLES.length]
}
