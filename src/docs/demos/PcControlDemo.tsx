import { useState } from 'react'
import { DemoFrame, PlayButton, Seg } from './shared'
import { useInView, useStepper, useZh } from './hooks'

type Path = 'same' | 'public'

const STEPS = {
  same: [
    { zh: '目标 PC 在「本机授权」勾选普通员工与有效期，生成 32 位随机 Token（仅存 SHA-256 哈希）', en: 'Target PC selects worker agents and expiry to issue a 32-char Token (only SHA-256 hash stored)', state: 'issued' },
    { zh: '控制端在「设备管理」点击「发现设备」，选择同中继在线 PC 并填入 Token 验证', en: 'Controller clicks Discover on the same relay, picks the online PC and verifies with the Token', state: 'connected' },
    { zh: 'Electron 主进程用系统 safeStorage 加密保存凭证，并建立 SSE 事件流', en: 'Desktop main process encrypts the Token with safeStorage and opens an SSE stream', state: 'leased' },
    { zh: '派发任务前获取 30 秒独占输入权租约（自动续租），被控端仅该员工输入框只读锁定', en: 'Acquires a 30 s exclusive input lease before sending; only that agent input is locked on target', state: 'running' },
    { zh: '一键撤销或到期时服务端立即推送 event: revoked，释放输入权并拒绝后续命令', en: 'Revoke or expiry pushes event: revoked immediately, releasing the lease and blocking new calls', state: 'revoked' },
  ],
  public: [
    { zh: '目标 PC 在自部署 HTTPS 中继签发 scoped Token（Leader 始终不可选）', en: 'Target PC issues a scoped Token on its HTTPS relay (Leader is always excluded)', state: 'issued' },
    { zh: '控制端输入对方公网 https:// 中继地址与 32 位 Token，自动识别目标设备', en: 'Controller enters the public https:// relay URL and 32-char Token to resolve the target PC', state: 'connected' },
    { zh: '访问接口 /api/pc-access/* 仅接受该 scoped Token，不复用管理员身份', en: '/api/pc-access/* accepts only the scoped Token — never admin credentials', state: 'leased' },
    { zh: '可发消息、传图、管任务队列与审批权限；取消运行与审批不要求占用输入权', en: 'Send tasks, images, manage queue and approve permissions; stop & approve bypass the lease', state: 'running' },
    { zh: '随时可在「已创建授权」撤销授权，本机其他员工与手机端互不干扰', en: 'Revoke anytime from created grants without interrupting other local agents or mobile', state: 'revoked' },
  ],
} as const

export default function PcControlDemo() {
  const zh = useZh()
  const [path, setPath] = useState<Path>('same')
  const [playing, setPlaying] = useState(true)
  const [ref, inView] = useInView<HTMLDivElement>()
  const steps = STEPS[path]
  const [step, setStep] = useStepper(steps.length, 2600, playing && inView)
  const cur = steps[Math.min(step, steps.length - 1)]
  const revoked = cur.state === 'revoked'

  return (
    <DemoFrame
      title={zh ? 'PC A ⇄ Token 授权 ⇄ PC B' : 'PC A ⇄ Scoped Token ⇄ PC B'}
      controls={
        <>
          <Seg<Path>
            label={zh ? '连接方式' : 'Connection mode'}
            value={path}
            onChange={(v) => { setPath(v); setStep(0) }}
            options={[
              { value: 'same', label: zh ? '同一中继发现' : 'Same relay' },
              { value: 'public', label: zh ? '公网 HTTPS 中继' : 'Public HTTPS' },
            ]}
          />
          <PlayButton playing={playing} onToggle={() => setPlaying((p) => !p)} />
        </>
      }
      caption={zh ? cur.zh : cur.en}
    >
      <div
        ref={ref}
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: '0.75rem',
          alignItems: 'stretch',
        }}
      >
        <div
          style={{
            padding: '0.8rem 0.9rem',
            borderRadius: 12,
            background: '#ffffff',
            border: '1px solid #cbd5e1',
            boxShadow: '0 2px 6px rgba(15, 23, 42, 0.04)',
          }}
        >
          <span style={{ display: 'inline-block', fontSize: '0.66rem', fontWeight: 600, color: '#4f46e5', letterSpacing: '0.03em', marginBottom: 4 }}>
            {zh ? '控制端' : 'CONTROLLER'}
          </span>
          <strong style={{ display: 'block', color: '#0f172a', fontSize: '0.88rem' }}>
            {zh ? 'PC A · 办公笔记本' : 'PC A · Work Laptop'}
          </strong>
          <span style={{ color: '#475569', fontSize: '0.73rem' }}>
            {revoked ? (zh ? '已断开连接' : 'Disconnected') : (zh ? '远程 · 主力工作站' : 'Remote · Workstation')}
          </span>
        </div>

        <div
          style={{
            padding: '0.75rem 0.85rem',
            borderRadius: 12,
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: 4,
            background: revoked ? '#fef2f2' : '#eef2ff',
            border: `1px solid ${revoked ? '#fca5a5' : '#a5b4fc'}`,
          }}
        >
          <strong style={{ display: 'block', color: revoked ? '#b91c1c' : '#3730a3', fontSize: '0.8rem' }}>
            {revoked ? 'event: revoked' : (path === 'same' ? (zh ? '同一中继 · Token' : 'Same relay · Token') : (zh ? 'HTTPS 中继 · Token' : 'HTTPS relay · Token'))}
          </strong>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: revoked ? '#991b1b' : '#4338ca' }}>
            {cur.state === 'issued' && 'SHA-256 hash stored'}
            {cur.state === 'connected' && 'Bearer · 32-char Token'}
            {cur.state === 'leased' && 'SSE stream active'}
            {cur.state === 'running' && '30s exclusive lease'}
            {cur.state === 'revoked' && 'lease released'}
          </span>
        </div>

        <div
          style={{
            padding: '0.8rem 0.9rem',
            borderRadius: 12,
            background: '#ffffff',
            border: '1px solid #86efac',
            boxShadow: '0 2px 6px rgba(15, 23, 42, 0.04)',
          }}
        >
          <span style={{ display: 'inline-block', fontSize: '0.66rem', fontWeight: 600, color: '#059669', letterSpacing: '0.03em', marginBottom: 4 }}>
            {zh ? '被控端' : 'TARGET'}
          </span>
          <strong style={{ display: 'block', color: '#0f172a', fontSize: '0.88rem' }}>
            {zh ? 'PC B · 主力 Mac Studio' : 'PC B · Mac Studio'}
          </strong>
          <span style={{ color: '#475569', fontSize: '0.73rem' }}>
            {cur.state === 'running' ? (zh ? '授权员工执行中（只读锁）' : 'Worker running (locked)') : (zh ? 'Leader 始终仅限本机' : 'Leader stays local')}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: '0.9rem' }} aria-hidden="true">
        {steps.map((s, idx) => (
          <span
            key={s.state}
            style={{
              width: idx === step ? 20 : 6,
              height: 6,
              borderRadius: 99,
              background: idx === step ? (revoked ? '#dc2626' : '#0e8a98') : '#cbd5e1',
              transition: 'all 0.25s ease',
            }}
          />
        ))}
      </div>
    </DemoFrame>
  )
}
