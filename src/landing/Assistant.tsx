import { useState } from 'react'
import OrbitAvatar from '../avatar/OrbitAvatar'
import { useI18n } from '../i18n/I18nProvider'
import { Guide, Handset } from './Shared'
import study from './media/study.jpg'
import './assistant.css'

export default function Assistant({ report }: { report: string }) {
  const zh = useI18n().locale === 'zh'
  const [connected, setConnected] = useState(false)
  const [dimmed, setDimmed] = useState(false)
  const lampCommand = dimmed
    ? (zh ? '把书房灯调亮' : 'Brighten the lamp')
    : (zh ? '把书房灯调到 30%' : 'Dim the lamp to 30%')

  return <section className="assistant-scene" id="assistant" data-dimmed={dimmed} aria-labelledby="assistant-heading">
    <img src={study} loading="lazy" decoding="async" alt="" width="1672" height="941" />
    <div className="assistant-layout wrap">
      <div className="chapter-copy">
        <p className="kicker">{zh ? '个人助手 · 语音通话' : 'Personal assistant · Voice calls'}</p>
        <h2 id="assistant-heading">{zh ? '腾不出手？' : 'Hands full?'}<br />{zh ? '给助手打个电话。' : 'Call your assistant.'}</h2>
        <p>{zh ? '在 Atolla 里给 Leader 打电话。问问工作进度，随时插话补充要求。接入智能家居后，也可以让它帮你调暗书房的灯。' :
          'Call your Leader in Atolla. Ask about a task or jump in with a new request. Connect your smart home to control the lights in your study by voice.'}</p>
        <div className="call-panel glass">
          <div className="call-line">
            <OrbitAvatar role="echo" size={54} state={connected ? 'replying' : 'idle'} />
            <div className="call-person">
              <strong>Echo · Leader</strong>
              <span>{connected ? (zh ? '通话演示中' : 'Demo call active') : (zh ? '试试语音通话' : 'Try a demo call')}</span>
            </div>
            {connected && <span className="waveform" aria-hidden="true">{[8,17,28,11,20,33,16,7].map(height =>
              <i key={height} style={{ height, animationDelay: '-' + height * 37 + 'ms' }} />)}</span>}
            <button className="call-switch" type="button" aria-pressed={connected}
              aria-label={connected ? (zh ? '挂断演示通话' : 'End demo call') : (zh ? '开始演示通话' : 'Start demo call')}
              onClick={() => setConnected(value => !value)}><Handset /></button>
          </div>
          <div className="lamp-control">
            <span aria-live="polite">
              {dimmed ? (zh ? '书房台灯已调至 30%。' : 'The lamp is at 30%.') :
                zh ? '书房台灯 · 100%' : 'Desk lamp · 100%'}
            </span>
            <button type="button" onClick={() => { setConnected(true); setDimmed(value => !value) }}>{lampCommand}</button>
          </div>
          {connected && <p className="transcript" role="status">
            <strong>{zh ? '“刚才的任务怎么样了？”' : '“How’s that task going?”'}</strong>
            <span>{report}</span>
          </p>}
        </div>
        <Guide slug="3-12-assistant">{zh ? '了解通话与智能家居' : 'About calls and smart home control'}</Guide>
        <small>{zh ? '智能家居交互示例，无需麦克风或真实设备。' : 'Smart home simulation. No microphone or real devices required.'}</small>
      </div>
    </div>
  </section>
}
