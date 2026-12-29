import { useState } from 'react'
import { useI18n } from '../i18n/I18nProvider'
import OrbitAvatar from '../avatar/OrbitAvatar'
import { Download, Guide } from './Shared'
import './ownership.css'

function AccessPass() {
  const zh = useI18n().locale === 'zh'
  const [granted, setGranted] = useState(true)
  const [agent, setAgent] = useState<'purr' | 'prism'>('purr')
  const name = agent === 'purr' ? 'Purr' : 'Prism'
  return <div className="access-pass glass" data-granted={granted}>
    <div className="pass-head">
      <span>Atolla &nbsp; / &nbsp; {zh ? '授权示例' : 'Sample pass'}</span>
      <strong>{granted ? (zh ? '已授权' : 'Active') : (zh ? '已撤销' : 'Revoked')}</strong>
    </div>
    <div className="pass-owner">
      <OrbitAvatar role={agent} size={74} state={granted ? 'idle' : 'offline'} />
      <div><strong>{name}</strong><span>{zh ? '仅此员工 · 有效期 24 小时' : 'One agent · Valid for 24 hours'}</span></div>
    </div>
    <div className="pass-code" aria-live="polite">
      <span>{zh ? '授权 Key' : 'Access key'}</span>
      <code>{granted ? '••••  ••••  ••••  ' + (agent === 'purr' ? 'PURR' : 'PRSM') : (zh ? '对方已无法访问' : 'Access revoked')}</code>
    </div>
    <div className="pass-actions">
      {granted ? <span>{zh ? '仅限普通员工' : 'Excludes Leader'}</span> : (
        <button type="button" onClick={() => setAgent(agent === 'purr' ? 'prism' : 'purr')}>
          {zh ? '切换员工' : 'Switch agent'}
        </button>
      )}
      <button type="button" onClick={() => setGranted(value => !value)}>
        {granted ? (zh ? '撤销授权' : 'Revoke key') : (zh ? '生成示例 Key' : 'Issue sample key')}
      </button>
    </div>
  </div>
}

function RelayMap() {
  const zh = useI18n().locale === 'zh'
  return <div className="relay-map" aria-hidden="true">
    <div>
      <svg width="50" height="50" viewBox="0 0 48 48"><rect x="4" y="8" width="40" height="26" rx="4"/><path d="M18 40h12M24 34v6"/></svg>
      Mac
    </div>
    <i />
    <div className="relay-host">
      <svg width="52" height="52" viewBox="0 0 48 48"><rect x="5" y="6" width="38" height="15" rx="4"/><rect x="5" y="27" width="38" height="15" rx="4"/><path d="M12 13.5h1m-1 21h1m11-21h12m-12 21h12"/></svg>
      {zh ? '自建中继' : 'Your relay'}
    </div>
    <i />
    <div>
      <svg width="49" height="49" viewBox="0 0 48 48"><rect x="12" y="3" width="24" height="42" rx="6"/><path d="M21 8h6m-6 32h6"/></svg>
      iPhone
    </div>
  </div>
}

export default function Ownership() {
  const zh = useI18n().locale === 'zh'
  return <>
    <section className="sharing chapter wrap" id="pc-control" aria-labelledby="sharing-title">
      <div className="chapter-copy">
        <p className="kicker">{zh ? '跨电脑协作 · 授权 Key' : 'PC to PC · Access keys'}</p>
        <h2 id="sharing-title">{zh ? '把数字员工' : 'Share an agent'}<br />{zh ? '借给队友。' : 'with a teammate.'}</h2>
        <p>{zh ? '选择普通数字员工，设置有效期，生成授权 Key。队友在另一台电脑上就能给它派任务。你可以随时撤销授权，Leader 始终由你掌握。' :
          'Choose an agent and set an expiry. A teammate can use the access key to assign tasks from another computer. Revoke access at any time. Your Leader stays private.'}</p>
        <Guide slug="3-11-pc-control">{zh ? '查看授权范围和撤销方式' : 'Review access and revocation'}</Guide>
      </div>
      <AccessPass />
    </section>
    <section className="hosting chapter wrap" id="relay" aria-labelledby="hosting-title">
      <div className="chapter-copy">
        <p className="kicker">{zh ? '服务自部署' : 'Self-hosting'}</p>
        <h2 id="hosting-title">{zh ? '自己的电脑，' : 'Your computer.'}<br />{zh ? '自己的中继。' : 'Your relay.'}</h2>
        <p>{zh ? '任务在你的电脑上运行。用部署向导将中继服务装到自己的 Linux 服务器，再配对 iPhone。想自己搭建 Atolla，也可以从源码运行。' :
          'Work runs on your computer. Use the installer to host a relay on your own Linux server and pair your iPhone. You can also run Atolla from source.'}</p>
        <div className="relay-guides">
          <Guide slug="2-3-relay-pairing">{zh ? '部署与配对' : 'Deploy and pair'}</Guide>
          <Guide slug="4-3-self-host">{zh ? '从源码运行' : 'Run from source'}</Guide>
        </div>
      </div>
      <RelayMap />
    </section>
    <section className="download-band" aria-labelledby="download-title">
      <h2 id="download-title">{zh ? '组建你的第一支 AI 团队。' : 'Build your first AI team.'}</h2>
      <Download />
      <span>macOS · Apple silicon</span>
      <Guide slug="2-1-install">{zh ? '查看安装说明' : 'Installation guide'}</Guide>
    </section>
  </>
}
