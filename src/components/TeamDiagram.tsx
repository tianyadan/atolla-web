import { useI18n } from '../i18n/I18nProvider'
import OrbitAvatar from '../avatar/OrbitAvatar'

/** Leader 协调中枢 + Atolla Family 多智能体协作示意 */
export default function TeamDiagram() {
  const { t } = useI18n()
  const agents = [
    { role: 'echo', state: 'working' as const },
    { role: 'spark', state: 'replying' as const },
    { role: 'prism', state: 'thinking' as const },
    { role: 'bloom', state: 'idle' as const },
    { role: 'nova', state: 'success' as const },
  ]

  return (
    <div className="team-diagram" aria-hidden="true">
      <div className="team-diagram__bell">
        <OrbitAvatar role="orbit" size={116} state="thinking" glow />
        <span className="team-diagram__bell-label">{t('collab.bell')}</span>
      </div>
      <ul className="team-diagram__tentacles">
        {agents.map((agent) => (
          <li key={agent.role} className="team-diagram__agent">
            <OrbitAvatar role={agent.role} size={56} state={agent.state} />
            <span>{t('collab.agent')}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
