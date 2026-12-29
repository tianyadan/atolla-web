import './App.css'
import './landing/landing.css'
import { useEffect, useReducer, useState } from 'react'
import SiteFooter from './components/SiteFooter'
import SiteNav from './components/SiteNav'
import { useI18n } from './i18n/I18nProvider'
import Hero from './landing/Hero'
import Workflow from './landing/Workflow'
import Assistant from './landing/Assistant'
import LumiStudio from './landing/LumiStudio'
import Ownership from './landing/Ownership'
import { reviewCommand, tasks, type Assignment } from './landing/commandReview'

// 同一项示例任务贯穿首屏、Leader 工作台、手机审批和语音进度，不在各屏各自模拟结果。
function ProductDemo() {
  const { locale } = useI18n()
  const [task, setTask] = useState<Assignment>(tasks[0])
  const [status, review] = useReducer(reviewCommand, 'pending')
  const zh = locale === 'zh'
  const report = status === 'approved' ? task[locale].result
    : status === 'declined' ? (zh ? '已保留改动，命令未执行。' : 'Changes saved. Command declined.')
    : (zh ? 'Purr 已完成修改，Prism 正在等你审批 ' + task.command + '。'
      : 'Purr finished the changes. Prism needs your approval to run ' + task.command + '.')

  function assign(nextTask: Assignment) {
    setTask(nextTask)
    review('replay')
  }

  return <>
    <Hero task={task} onAssign={assign} result={status === 'pending' ? null : report} />
    <Workflow task={task} status={status} onAssign={assign} onReview={review} />
    <Assistant report={report} />
  </>
}

export default function App() {
  const { t } = useI18n()

  useEffect(() => {
    // 文档页会重写标题。通过站内导航回到首页时不重新加载 HTML，需要恢复当前语言的标题。
    document.title = t('meta.title')
  }, [t])

  return (
    <div className="landing" id="top">
      <SiteNav />
      <main>
        <ProductDemo />
        <LumiStudio />
        <Ownership />
      </main>
      <SiteFooter />
    </div>
  )
}
