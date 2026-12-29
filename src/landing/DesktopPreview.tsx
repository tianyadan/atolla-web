import { memo, useEffect, useRef, useState } from 'react'
import LumiPortrait from '../avatar/LumiPortrait'
import OrbitAvatar from '../avatar/OrbitAvatar'
import { AVATAR_META, avatarAssetUrl } from '../avatar/model'
import { useI18n } from '../i18n/I18nProvider'
import { LinkArrow } from './Shared'
import { tasks, type Assignment } from './commandReview'
import DesktopComposer from './DesktopComposer'
import './desktop-preview.css'

const agents = ['echo', 'purr', 'prism', 'orbit'] as const
type Agent = typeof agents[number]
const engines = { echo: 'Leader', purr: 'Codex', prism: 'Cursor', orbit: 'Claude' }

export type DesktopPreviewProps = {
  task: Assignment
  result: string | null
  onAssign: (task: Assignment) => void
}

type Selection = {
  selected: Agent
  onSelect: (role: Agent) => void
}

// 只给主角分配动态画布。倒影始终在磨砂层下方，前景动效不会让整片玻璃逐帧重新采样。
const HeroCharacter = memo(function HeroCharacter({ selected, onSelect }: Selection) {
  const { locale } = useI18n()
  const next = agents[(agents.indexOf(selected) + 1) % agents.length]
  return <>
    <div className="hero-reflection" aria-hidden="true">
      <img className="hero-pose" src={avatarAssetUrl(selected)} alt="" width="512" height="512" draggable={false} />
    </div>
    <button className="hero-lumi" type="button" aria-label={locale === 'zh' ? '切换 Lumi 形象' : 'Change Lumi'}
      onClick={() => onSelect(next)}>
      <span className="hero-pose">
        <OrbitAvatar role={selected} size={512} facing="left" gaze fluid className="hero-character" />
      </span>
    </button>
  </>
})

type SidebarProps = Selection & Pick<DesktopPreviewProps, 'task' | 'onAssign'>

function ConversationList({ selected, onSelect, task, onAssign }: SidebarProps) {
  const { locale } = useI18n()
  const zh = locale === 'zh'
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState('all')
  const [collapsed, setCollapsed] = useState(false)
  const search = query.trim().toLowerCase()
  const preview = {
    echo: 'Leader', purr: task[locale].fix, prism: task[locale].verify,
    orbit: zh ? '书房灯光与通话' : 'Study lights and calls',
  }
  const matches = (role: Agent) => {
    const isAssistant = role === 'orbit'
    if (collapsed) return true
    if ((group === 'dev' && isAssistant) || (group === 'personal' && !isAssistant)) return false
    return [role, AVATAR_META[role].zh, engines[role], preview[role]].join(' ').toLowerCase().includes(search)
  }
  const today = agents.filter(role => role !== 'echo' && role !== 'orbit' && matches(role))
  const hasOrbit = matches('orbit')
  function agentRow(role: Agent) {
    const name = AVATAR_META[role].en
    return <button key={role} className="agent-row" type="button" data-agent={role}
      aria-label={name + ' · ' + engines[role]} aria-pressed={selected === role} onClick={() => onSelect(role)}>
      <span className="row-portrait">
        <LumiPortrait role={role} />
        {role === 'echo' ? <svg className="leader-mark" aria-hidden="true" viewBox="0 0 18 18">
          <path d="m3 5 3.5 3L9 3l2.5 5L15 5l-1.5 7h-9ZM5 15h8" />
        </svg> : <i />}
      </span>
      <span className="row-copy">
        <strong>{name}{role !== 'echo' && <em>{engines[role]}</em>}</strong>
        <span>{preview[role]}</span>
      </span>
    </button>
  }
  function startTask(command: string) {
    const next = tasks.find(option => option.command === command)
    if (!next) return
    setQuery('')
    setGroup('all')
    onSelect('echo')
    onAssign(next)
  }
  const collapseLabel = collapsed ? (zh ? '展开侧栏' : 'Show sidebar') : (zh ? '收起侧栏' : 'Collapse sidebar')
  return <div className="crew" data-collapsed={collapsed} role="group" aria-label={zh ? '数字员工会话' : 'Agent conversations'}>
    <div className="traffic" aria-hidden="true"><i /><i /><i /></div>
    <div className="desk-tools">
      <strong className="desk-brand">Atolla</strong>
      <label className="desk-new" title={zh ? '新建示例任务' : 'Start a sample task'}>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M10 4v12" /></svg>
        <select aria-label={zh ? '新建示例任务' : 'Start a sample task'} value="" onChange={event => startTask(event.target.value)}>
          <option value="" disabled>{zh ? '新建示例任务' : 'Start a sample task'}</option>
          {tasks.map(option => <option key={option.command} value={option.command}>{option[locale].request}</option>)}
        </select>
      </label>
      <button type="button" className="desk-toggle" aria-label={collapseLabel} title={collapseLabel}
        aria-expanded={!collapsed} onClick={() => setCollapsed(value => !value)}>
        <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2" y="3" width="16" height="14" rx="2" /><path d="M8 3v14" /></svg>
      </button>
    </div>
    {agentRow('echo')}
    <label className="desk-search">
      <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8" cy="8" r="5.5" /><path d="m12 12 5 5" /></svg>
      <input type="search" value={query} onChange={event => setQuery(event.target.value)}
        aria-label={zh ? '搜索数字员工或会话' : 'Search conversations'} placeholder={zh ? '搜索数字员工或会话' : 'Search conversations'} />
    </label>
    <div className="desk-groups">
      <select aria-label={zh ? '筛选分组' : 'Filter by group'} value={group} onChange={event => setGroup(event.target.value)}>
        <option value="all">{zh ? '全部分组' : 'All groups'}</option>
        <option value="dev">{zh ? '研发组' : 'Engineering'}</option>
        <option value="personal">{zh ? '个人助手' : 'Assistant'}</option>
      </select>
      <a href="#avatars" aria-label={zh ? '设置员工形象' : 'Customize agents'}>
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="m8 2 4 0 .8 2.1 2 .9 2.1-.3 1.7 3.4L17 10l.1 2.1.9 1.8-2.8 2.9-2.2-.5-1.2 1.9H8.2L7 16.3l-2.2.5L2 13.9l.9-1.8L3 10 1.4 8.1l1.7-3.4 2.1.3 2-.9Z" />
          <circle cx="10" cy="10" r="2.7" />
        </svg>
      </a>
    </div>
    <div className="desk-recent">
      {today.length > 0 && <small>{zh ? '今天' : 'Today'}</small>}
      {today.map(agentRow)}
      {hasOrbit && <><small>{zh ? '7 天内' : 'Previous 7 days'}</small>{agentRow('orbit')}</>}
      {!today.length && !hasOrbit && <button type="button" className="reset-filters" onClick={() => { setGroup('all'); setQuery('') }}>
        {zh ? '无匹配，清除筛选' : 'No matches. Clear filters'}
      </button>}
    </div>
    <a className="desk-account" href="#devices" aria-label={zh ? '查看已连接设备' : 'View connected devices'}>
      <img width="24" height="24" src="/atolla-nav-mark.png" alt="" />
      <span>Alex</span>
      <svg viewBox="0 0 22 20" aria-hidden="true"><path d="M12 14H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2M10 14v3m-4 0h6" /><rect x="14" y="7" width="6" height="11" rx="1.4" /></svg>
    </a>
  </div>
}

function AgentResponse({ selected, task, result }: Pick<DesktopPreviewProps, 'task' | 'result'> & { selected: Agent }) {
  const { locale } = useI18n()
  const zh = locale === 'zh'
  const assistant = selected === 'orbit'
  const job = task[locale]
  const lines = {
    echo: zh ? '修改已完成，等你确认验证命令。' : 'Changes are ready. Review the next command.',
    purr: job.reply,
    prism: zh ? '验证命令已准备好，审批后就可以运行。' : 'The check is ready to run after approval.',
    orbit: zh ? '可以。给我打电话，告诉我想要的亮度。' : 'Of course. Call me and tell me how bright you’d like it.',
  }
  const response = !assistant && result ? result : lines[selected]
  const action = assistant ? (zh ? '给助手打电话' : 'Call the assistant')
    : result ? (zh ? '查看审批结果' : 'View decision') : (zh ? '在 iPhone 上审批' : 'Review on iPhone')
  return <>
    <div className="chat-user">
      <small>{zh ? '你' : 'You'}</small>
      <p>{assistant ? (zh ? '帮我把书房灯调暗一点。' : 'Dim the study lights, please.') : job.request}</p>
    </div>
    <div className="chat-answer">
      <div className="chat-who">
        <LumiPortrait role={selected} />
        <strong>{AVATAR_META[selected].en}</strong>
        <span>{engines[selected]}</span>
        <span>{assistant ? '2s' : '18s'}</span>
      </div>
      <p aria-live="polite">{response}</p>
      {selected === 'echo' && <ul className="desk-steps">
        <li><b>Purr</b>{job.fix}</li>
        <li><b>Prism</b>{job.verify}</li>
      </ul>}
      {!assistant && <details className="desk-log">
        <summary>{zh ? '查看执行记录 · 2 项' : 'Activity · 2 steps'}</summary>
        <p>{zh ? '修改已保存到 Mac。' : 'Changes saved on Mac.'}</p>
        <p>{result ?? (zh ? '命令正在等待审批。' : 'Waiting for approval.')}</p>
      </details>}
      <a className="chat-action" href={assistant ? '#assistant' : '#authorize'}>
        <svg viewBox="0 0 20 20" aria-hidden="true">
          {assistant ? <path d="M4 8v4m4-8v12m4-14v16m4-11v6" /> : <path d="m4 5 5 5-5 5m7-1h5" />}
        </svg>
        <code>{assistant ? 'Smart Home' : task.command}</code>
        <span>{action}</span><LinkArrow />
      </a>
    </div>
  </>
}

type ConversationProps = Pick<DesktopPreviewProps, 'task' | 'result'> & { selected: Agent }

function Conversation({ selected, task, result }: ConversationProps) {
  const { locale } = useI18n()
  const feed = useRef<HTMLDivElement>(null)
  // 切换员工时保留各自的本地记录，新任务由外层 key 重置，避免把旧补充带到另一条命令。
  const [history, setHistory] = useState<Partial<Record<Agent, string[]>>>({})
  const notes = history[selected]
  function addNote(text: string) {
    setHistory(previous => ({ ...previous, [selected]: [...(previous[selected] ?? []).slice(-5), text] }))
  }
  const zh = locale === 'zh'
  useEffect(() => {
    if (feed.current) feed.current.scrollTop = notes?.length ? feed.current.scrollHeight : 0
  }, [notes, selected])

  return <div className="sample-chat">
    <div className="desk-transcript" ref={feed} tabIndex={0} aria-label={zh ? '示例对话' : 'Sample chat'}>
      <AgentResponse key={selected} selected={selected} task={task} result={result} />
      <div className="desk-notes" aria-live="polite">
        {notes?.map((text, index) => <div className="chat-user" key={index}>
          <p>{text}</p><small>{zh ? '已添加至本页演示' : 'Added to this demo'}</small>
        </div>)}
      </div>
    </div>
    {/* 只保留本页最近的几条补充，不提交给服务端，也不触发真实命令。 */}
    <DesktopComposer key={selected + locale} assistant={selected === 'orbit'} onSend={addNote} />
  </div>
}

export default function DesktopPreview({ task, result, onAssign }: DesktopPreviewProps) {
  const [selected, setSelected] = useState<Agent>('echo')
  const { locale } = useI18n()
  return <div className="hero-stage" data-mascot={selected}>
    <HeroCharacter selected={selected} onSelect={setSelected} />
    <section className="workbench glass" aria-label={locale === 'zh' ? 'Atolla 电脑版交互演示' : 'Atolla desktop demo'}>
      <ConversationList selected={selected} onSelect={setSelected} task={task} onAssign={onAssign} />
      <Conversation key={task.command} selected={selected} task={task} result={result} />
    </section>
  </div>
}
