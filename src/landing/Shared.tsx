import type { ReactNode } from 'react'
import { AppleMark, RELEASE_URL } from '../components/Download'
import { useI18n } from '../i18n/I18nProvider'
import { onLinkClick } from '../router'

export function LinkArrow() {
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 12h16m-7-7 7 7-7 7" />
  </svg>
}

export function Guide({ slug, children }: { slug: string; children: ReactNode }) {
  const href = '/docs/' + slug
  return <a className="guide-link" href={href} onClick={event => onLinkClick(event, href)}>
    {children}<LinkArrow />
  </a>
}

export function Download() {
  const { t } = useI18n()
  return <a className="pearl" href={RELEASE_URL} target="_blank" rel="noopener noreferrer">
    <AppleMark size={24} /> {t('download.mac')}
  </a>
}

export function Handset() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M5 2h3l2.2 5.3c.3.7.1 1.4-.4 1.9L8.1 11a14 14 0 0 0 5 5l1.8-1.7c.5-.6 1.3-.7 2-.4L22 16v3c0 1.7-1.3 3-3 3C10.1 21.3 2.7 13.9 2 5a3 3 0 0 1 3-3Z" />
  </svg>
}
