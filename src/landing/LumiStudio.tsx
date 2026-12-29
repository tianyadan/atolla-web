import { useState } from 'react'
import { AVATAR_ROLES, AVATAR_META, AVATAR_STATES, type AvatarRole, type AvatarState } from '../avatar/model'
import OrbitAvatar from '../avatar/OrbitAvatar'
import LumiPortrait from '../avatar/LumiPortrait'
import { useI18n } from '../i18n/I18nProvider'
import { Guide } from './Shared'

// 官网只展示选定的形象，保留共享角色表和其他页面使用的颜色映射。
const galleryRoles = AVATAR_ROLES.filter(role => role !== 'spark')

/** 候选项只加载静态缩略图，互动展位复用一个动态实例。 */
export default function LumiStudio() {
  const { t, locale } = useI18n()
  const zh = locale === 'zh'
  const [role, setRole] = useState<AvatarRole>('echo')
  const [mood, setMood] = useState<AvatarState>('thinking')
  const meta = AVATAR_META[role]
  return <section className="studio chapter wrap" id="avatars" aria-labelledby="studio-title">
    <div className="chapter-copy">
      <p className="kicker">{zh ? 'Agent · 数字员工' : 'Agents · Digital employees'}</p>
      <h2 id="studio-title">{zh ? '认识你的 Lumi。' : 'Meet your Lumi.'}</h2>
      <p>{zh ? '给每位数字员工设置岗位、工作区、技能和权限。选一款 Lumi 作为头像，一眼就能认出谁在思考，谁在等你。' :
        'Give each agent a role, workspace, skills and permissions. Pick a Lumi so you can see at a glance who is thinking and who needs you.'}</p>
      <div className="skins" role="group" aria-label={zh ? '选择 Lumi 形象' : 'Choose a Lumi'}>
        {galleryRoles.map(id => <button type="button" key={id} aria-pressed={role === id}
          aria-label={AVATAR_META[id][locale]} onClick={() => setRole(id)}>
          <LumiPortrait role={id} />
        </button>)}
      </div>
      <Guide slug="3-2-agents">{zh ? '创建自己的数字员工' : 'Set up an agent'}</Guide>
    </div>
    <div className="lumi-display" style={{ '--lumi-color': meta.glow } as React.CSSProperties}>
      <div className="lumi-model">
        <OrbitAvatar role={role} state={mood} detail priority={false} size={288} fluid />
      </div>
      <strong aria-live="polite">{zh ? meta.zh + ' · ' : ''}{meta.en}</strong>
      <div className="expressions" role="group" aria-label={t('avatars.states')}>
        {AVATAR_STATES.map(state => <button key={state} type="button" aria-pressed={mood === state}
          onClick={() => setMood(state)}>{t('avatars.state.' + state)}</button>)}
      </div>
    </div>
  </section>
}
