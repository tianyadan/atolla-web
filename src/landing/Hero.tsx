import { useCallback, useState } from 'react'
import { useI18n } from '../i18n/I18nProvider'
import DemoVideo from './DemoVideo'
import DesktopPreview, { type DesktopPreviewProps } from './DesktopPreview'
import { Download, Guide } from './Shared'
import './hero.css'

const engines = [
  { logo: 'claude', name: 'Claude Code' },
  { logo: 'codex', name: 'Codex' },
  { logo: 'cursor', name: 'Cursor' },
]

export default function Hero(props: DesktopPreviewProps) {
  const zh = useI18n().locale === 'zh'
  const [demoOpen, setDemoOpen] = useState(false)
  const closeDemo = useCallback(() => setDemoOpen(false), [])
  return <>
    <section className="lumi-hero" aria-labelledby="hero-heading">
      <div className="hero-layout">
        <div className="hero-story">
          <h1 id="hero-heading">{zh ? '一个人，' : 'One person.'}<br />{zh ? '一支 AI 团队。' : 'One AI team.'}</h1>
          <p>{zh ? '在 Mac 上调度 AI 员工，' : 'Run your AI team on Mac.'}<br />
            {zh ? '用 iPhone 查看进度、审批命令。' : 'Check in and approve from iPhone.'}</p>
          <div className="hero-actions">
            <Download />
            <button className="try-link" type="button" aria-haspopup="dialog" onClick={() => setDemoOpen(true)}>
              <svg viewBox="0 0 36 36" width="36" height="36" aria-hidden="true">
                <circle cx="18" cy="18" r="16.8" stroke="currentColor" strokeWidth="1.2" fill="none" />
                <path fill="currentColor" d="M15 12v12l10-6Z" />
              </svg>
              {zh ? '体验演示' : 'Try the demo'}
            </button>
          </div>
        </div>
        <DesktopPreview {...props} />
      </div>
    </section>
    {demoOpen ? <DemoVideo onClose={closeDemo} /> : null}
    <section className="engine-switchboard wrap" id="engines" aria-label={zh ? '支持的 AI 引擎' : 'Supported AI engines'}>
      <Guide slug="3-1-multi-engine">{zh ? '为每位员工选择引擎' : 'Pick an engine for each agent'}</Guide>
      <ul>{engines.map(engine => <li key={engine.logo}>
        <img width="30" height="30" src={'/engine-logos/' + engine.logo + '.svg'} alt="" />
        {engine.name}
      </li>)}</ul>
    </section>
  </>
}
