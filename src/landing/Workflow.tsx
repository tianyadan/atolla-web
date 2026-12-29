import { useState } from 'react'
import OrbitAvatar from '../avatar/OrbitAvatar'
import { useI18n } from '../i18n/I18nProvider'
import { Guide, LinkArrow } from './Shared'
import ApprovalPhone from './ApprovalPhone'
import { reviewLabels, tasks, type Assignment, type ReviewProps } from './commandReview'
import './workflow.css'

type WorkflowProps = ReviewProps & { onAssign: (task: Assignment) => void }

export default function Workflow({ task, status, onAssign, onReview }: WorkflowProps) {
  const { locale } = useI18n()
  const zh = locale === 'zh'
  const [islandOpen, setIslandOpen] = useState(false)
  const job = task[locale]
  const pending = status === 'pending'
  const label = reviewLabels[locale][status]

  function dispatchTask(assignment: Assignment) {
    onAssign(assignment)
    setIslandOpen(false)
  }

  return <div className="task-story" data-review={status}>
    <section className="chapter wrap" id="leader" aria-labelledby="leader-heading">
      <div className="chapter-copy">
        <p className="kicker">{zh ? 'Leader 任务派发' : 'Leader dispatch'}</p>
        <h2 id="leader-heading">{zh ? '说一次，' : 'One request.'}<br />{zh ? '大家分头做。' : 'A team at work.'}</h2>
        <p>{zh ? '把目标交给 Leader。它拆解任务、分派给合适的数字员工，再把每个人的结果汇总到同一段对话。' :
          'Tell the Leader what you need. It assigns work to the right agents and brings their results back to one conversation.'}</p>
        <div className="job-picker" role="group" aria-label={zh ? '选择任务派给 Leader' : 'Assign a task to the Leader'}>
          {tasks.map((option) => <button type="button" key={option.command} aria-pressed={option === task}
            onClick={() => dispatchTask(option)}>
            {option[locale].request}<LinkArrow />
          </button>)}
        </div>
        <Guide slug="3-3-collaboration">{zh ? '了解团队协作' : 'Explore collaboration'}</Guide>
      </div>
      <div className="mac-scene">
        <div className="mac-surface glass">
          <div className="mac-menubar">
            <strong>Atolla</strong>
            <button type="button" className="mac-island" onClick={() => setIslandOpen(value => !value)}
              aria-expanded={islandOpen} aria-controls="mac-events">
              <OrbitAvatar role="prism" size={25} />
              <span className="signal" />{label}<span className="island-toggle" aria-hidden="true">⌄</span>
            </button>
            <span>09:41</span>
          </div>
          <div className="mac-events" id="mac-events" hidden={!islandOpen}>
            <a href="#authorize" onClick={() => setIslandOpen(false)}>
              <OrbitAvatar role="prism" size={38} /><span>Prism · {label}<code>{task.command}</code></span><LinkArrow />
            </a>
          </div>
          <div className="dispatch" key={task.command} aria-live="polite">
            <div className="dispatch-boss"><OrbitAvatar role="echo" size={64} state={pending ? 'thinking' : 'idle'} />
              <div><strong>Echo · Leader</strong><span>{zh ? '已派发给两位数字员工' : 'Assigned to two agents'}</span></div>
            </div>
            <div className="dispatch-steps">
              <div><OrbitAvatar role="purr" size={48} state="success" /><div>
                <strong>Purr <em>Codex</em></strong><span>{job.fix}</span>
              </div><b className="done-check" aria-label={zh ? '已完成' : 'Done'}>✓</b></div>
              <div><OrbitAvatar role="prism" size={48} state={pending ? 'waiting' : 'idle'} /><div>
                <strong>Prism <em>Cursor</em></strong><span>{job.verify}</span>
              </div><i className="signal" /></div>
            </div>
            <div className="dispatch-result">
              <span>{pending ? task.command : status === 'approved' ? job.result :
                zh ? '审批已拒绝，未运行命令。' : 'Declined. No command ran.'}</span>
              <a href="#authorize">{pending ? (zh ? '去审批' : 'Review') : (zh ? '查看结果' : 'View')}<LinkArrow /></a>
            </div>
          </div>
        </div>
      </div>
    </section>
    <section className="chapter devices wrap" id="devices" aria-labelledby="devices-heading">
      <div className="chapter-copy">
        <p className="kicker">{zh ? 'PC 与 iPhone 互通' : 'PC and iPhone'}</p>
        <h2 id="devices-heading">{zh ? '电脑上执行，' : 'Run it on Mac.'}<br />{zh ? '手机上决定。' : 'Decide on iPhone.'}</h2>
        <p>{zh ? '出门后，在 iPhone 上接着聊、查看命令输出。遇到需要审批的操作，先看清命令和来源，再选择允许一次或拒绝。' :
          'Keep chatting and check command output away from your desk. Review the exact command and the requesting device before you allow or decline it.'}</p>
        <Guide slug="3-5-approval">{zh ? '了解命令审批' : 'How approvals work'}</Guide>
        <div id="island" className="island-copy">
          <h3>{zh ? '轻点灵动岛，处理审批。' : 'Review in the Dynamic Island.'}</h3>
          <p>{zh ? '在这台 iPhone 上，点开灵动岛查看命令和来源，或轻点 Echo 的通知读消息。你的决定也会同步到上方的 Mac。' :
            'In this demo, tap the island to review the command or open Echo’s notification to read the update. Your decision appears on the Mac above.'}</p>
          <Guide slug="3-9-observability">{zh ? '查看灵动岛交互' : 'Explore the islands'}</Guide>
        </div>
      </div>
      <ApprovalPhone key={task.command} task={task} status={status} onReview={onReview} />
    </section>
  </div>
}
