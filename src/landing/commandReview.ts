export type ReviewStatus = 'pending' | 'approved' | 'declined'
export type ReviewAction = 'allow' | 'deny' | 'replay'

// 电脑和手机共用唯一审批结果，避免连点或迟到事件覆盖已作出的选择。演示不调用真实命令接口。
export function reviewCommand(status: ReviewStatus, action: ReviewAction): ReviewStatus {
  if (action === 'replay') return 'pending'
  if (status !== 'pending') return status
  return action === 'allow' ? 'approved' : 'declined'
}

export const tasks = [
  {
    command: 'npm run test',
    zh: {
      request: '修复登录异常，补上回归测试。',
      prompt: '帮我修复登录页的问题',
      reply: '已定位问题，准备验证修复。',
      fix: '修复登录状态失效的问题',
      verify: '补上会话过期的回归测试',
      result: '登录修复已通过回归测试。',
    },
    en: {
      request: 'Fix sign-in and add a regression test.',
      prompt: 'Fix the sign-in page.',
      reply: 'Found the bug. Ready to test.',
      fix: 'Fix the expired session',
      verify: 'Cover session expiry in tests',
      result: 'The sign-in fix passed regression tests.',
    },
  },
  {
    command: 'npm run build',
    zh: {
      request: '优化首页加载，检查构建体积。',
      prompt: '帮我优化首页加载',
      reply: '已经改好，准备检查构建体积。',
      fix: '将非首屏图片改为延迟加载',
      verify: '检查构建产物与资源体积',
      result: '构建成功，首屏资源清单已整理好。',
    },
    en: {
      request: 'Speed up the homepage and check bundle size.',
      prompt: 'Speed up the homepage.',
      reply: 'Ready to check the bundle size.',
      fix: 'Lazy-load images below the fold',
      verify: 'Review the build and bundle size',
      result: 'Build passed. The asset report is ready.',
    },
  },
] as const

export type Assignment = (typeof tasks)[number]

export const reviewLabels = {
  zh: { pending: '等待审批', approved: '已完成', declined: '已拒绝' },
  en: { pending: 'Needs approval', approved: 'Completed', declined: 'Declined' },
}

export type ReviewProps = {
  status: ReviewStatus
  task: Assignment
  onReview: (action: ReviewAction) => void
}
