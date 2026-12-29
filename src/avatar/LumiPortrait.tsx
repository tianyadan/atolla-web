import { memo, useSyncExternalStore } from 'react'
import { avatarAssetUrl, type AvatarRole } from './model'
import './avatar.css'

// 引擎比 React 晚到时只补画一次。直接复用原图坐标，不注册动画、视区观察器或画布。
function subscribeToEngine(onReady: () => void) {
  if (window.OrbitAvatar) return () => {}
  const script = document.querySelector('script[src="/atolla-avatars/orbit.js"]')
  script?.addEventListener('load', onReady, { once: true })
  return () => script?.removeEventListener('load', onReady)
}

const readEyes = () => window.OrbitAvatar?.expressionFor

export default memo(function LumiPortrait({ role }: { role: AvatarRole }) {
  const expressionFor = useSyncExternalStore(subscribeToEngine, readEyes, () => undefined)
  const eyes = expressionFor?.(role, 'idle')
  return <span className="lumi-portrait" data-role={role} aria-hidden="true">
    <img src={avatarAssetUrl(role)} loading="lazy" decoding="async" alt="" width="64" height="64" draggable={false} />
    {eyes && <svg viewBox="0 0 1000 1000" fill="none" stroke="#fffaff" strokeWidth="39" strokeLinecap="round">
      <path d={eyes[0]} /><path d={eyes[1]} />
    </svg>}
  </span>
})
