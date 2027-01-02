import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'

const images = [
  '/manual/leader-dispatch-card.png',
  '/manual/leader-dispatch-content.png',
]

test('Leader docs show the dispatch card and assignee brief in both languages', () => {
  for (const locale of ['zh', 'en']) {
    const src = readFileSync(`src/docs/content/${locale}/3-13-leader.md`, 'utf8')
    for (const image of images) {
      assert.match(src, new RegExp(image.replaceAll('/', '\\/')))
      assert.ok(existsSync('public' + image), image)
    }
    assert.doesNotMatch(src, /tianhaowen|DEV 调试模式/)
  }

  const zh = readFileSync('src/docs/content/zh/3-13-leader.md', 'utf8')
  const en = readFileSync('src/docs/content/en/3-13-leader.md', 'utf8')
  assert.match(zh, /## 派发确认卡/)
  assert.match(zh, /## 派发卡片/)
  assert.match(zh, /## 员工收到的内容/)
  assert.match(en, /## Dispatch confirmation cards/)
  assert.match(en, /## Dispatch cards/)
  assert.match(en, /## What the assignee receives/)
})
