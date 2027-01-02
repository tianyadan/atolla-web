import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useI18n } from '../i18n/I18nProvider'
import './demo-video.css'

export const DEMO_VIDEO_SRC = '/demo/atolla-pc.mp4'

export default function DemoVideo({ onClose }: { onClose: () => void }) {
  const zh = useI18n().locale === 'zh'
  const titleId = useId()
  const videoRef = useRef<HTMLVideoElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const overflow = document.body.style.overflow
    const video = videoRef.current
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    void video?.play().catch(() => {})

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab' || !panelRef.current) return
      const focusable = [...panelRef.current.querySelectorAll<HTMLElement>('button, video')]
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      video?.pause()
      previous?.focus()
    }
  }, [onClose])

  return createPortal(
    <div className="demo-video" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}>
      <div className="demo-video__panel glass" role="dialog" aria-modal="true" aria-labelledby={titleId} ref={panelRef}>
        <div className="demo-video__bar">
          <h2 id={titleId}>{zh ? '产品演示' : 'Product demo'}</h2>
          <button ref={closeRef} className="demo-video__close" type="button" onClick={onClose}
            aria-label={zh ? '关闭演示' : 'Close demo'}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <video ref={videoRef} className="demo-video__player" src={DEMO_VIDEO_SRC} controls playsInline
          muted autoPlay preload="auto" width={1408} height={910}>
          {zh ? '当前浏览器无法播放这段演示。' : 'This browser cannot play the demo.'}
        </video>
      </div>
    </div>,
    document.body,
  )
}
