import { useRef, useState } from 'react'
import { useI18n } from '../i18n/I18nProvider'

type ComposerProps = { assistant: boolean; onSend: (message: string) => void }

const models = ['GPT-6.3-Astra', 'Claude Code', 'Cursor']

export default function DesktopComposer({ assistant, onSend }: ComposerProps) {
  const zh = useI18n().locale === 'zh'
  const suggestions = assistant
    ? (zh ? ['调到 30% 就好。', '帮我开启阅读模式。'] : ['Set it to 30%.', 'Turn on reading mode.'])
    : (zh ? ['完成后把结果发到我的 iPhone。', '请附上完整的命令输出。'] : ['Send the result to my iPhone.', 'Include the full command output.'])
  // 输入只更新编辑框，不让上层的头像、模糊背景和会话随每个按键重新渲染。
  const [draft, setDraft] = useState(suggestions[0])
  const [model, setModel] = useState(models[0])
  const field = useRef<HTMLTextAreaElement>(null)
  const modelLabel = zh ? '选择演示模型' : 'Choose demo model'
  const insertLabel = zh ? '插入示例要求' : 'Insert sample request'

  return <form className="desk-composer" aria-label={zh ? '演示输入框，消息仅在本页显示' : 'Demo composer. Messages stay on this page.'}
    onSubmit={event => {
      event.preventDefault()
      const message = draft.trim()
      if (!message) return
      onSend(message)
      setDraft('')
      field.current?.focus({ preventScroll: true })
    }}>
    <label className="desk-model" title={modelLabel}>
      {model}{model === models[0] && <strong>Max</strong>}
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 10 4-4 4 4" /></svg>
      <select aria-label={modelLabel} value={model} onChange={event => setModel(event.target.value)}>
        {models.map(name => <option key={name} value={name}>{name}</option>)}
      </select>
    </label>
    <textarea ref={field} rows={1} value={draft} maxLength={240}
      aria-label={zh ? '补充要求' : 'Add instructions'} placeholder={zh ? '补充要求或调整当前任务…' : 'Add instructions…'}
      onChange={event => setDraft(event.target.value)}
      onKeyDown={event => {
        if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !event.nativeEvent.isComposing) {
          event.preventDefault()
          event.currentTarget.form?.requestSubmit()
        }
      }} />
    <div className="desk-send-row">
      <label className="desk-insert" title={insertLabel}>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M10 4v12" /></svg>
        <select value="" aria-label={insertLabel} onChange={event => {
          setDraft(event.target.value)
          field.current?.focus({ preventScroll: true })
        }}>
          <option value="" disabled>{insertLabel}</option>
          {suggestions.map(text => <option key={text}>{text}</option>)}
        </select>
      </label>
      <span className="desk-meter" aria-hidden="true">67%</span>
      <span className="desk-shortcut">Ctrl + Enter</span>
      <span className="desk-mode">
        <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2" y="3" width="16" height="11" rx="2" /><path d="M10 14v3m-4 0h8" /></svg>
        {zh ? '开发模式' : 'Developer'} <b>DEV</b>
      </span>
      <button className="desk-send" type="submit" disabled={!draft.trim()}>{zh ? '发送' : 'Send'}</button>
    </div>
  </form>
}
