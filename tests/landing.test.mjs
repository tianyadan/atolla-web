import { after, before, beforeEach, afterEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { setTimeout as wait } from 'node:timers/promises'
import { act, createElement } from 'react'
import { JSDOM } from 'jsdom'
import { createServer } from 'vite'

// 在 Node 内挂载正式 React 组件。保留真实路由、语言切换和状态逻辑，不连接任何业务服务。
let server, dom, root, Root, Provider, createRoot, reviewCommand
const query = selector => {
  const element = document.querySelector(selector)
  assert.ok(element, 'Missing selector: ' + selector)
  return element
}
const click = async selector => act(async () => { query(selector).click() })

const DESKTOP_RELEASE = 'https://github.com/tianyadan/Atolla/releases/tag/desktop-macos-v0.7.6'
function assertDesktopDownloadLinks() {
  for (const selector of ['.hero-actions .pearl', '.download-band .pearl', '.site-nav__cta', '.site-nav__drawer-cta']) {
    assert.equal(query(selector).href, DESKTOP_RELEASE, selector)
  }
}

before(async () => {
  dom = new JSDOM(readFileSync('index.html', 'utf8'), { url: 'https://atolla.example/', pretendToBeVisual: true })
  const { window } = dom
  Object.assign(globalThis, {
    window, document: window.document, localStorage: window.localStorage,
    HTMLElement: window.HTMLElement, Event: window.Event, IS_REACT_ACT_ENVIRONMENT: true,
    requestAnimationFrame: window.requestAnimationFrame.bind(window),
    cancelAnimationFrame: window.cancelAnimationFrame.bind(window),
  })
  window.scrollTo = () => {}
  window.HTMLElement.prototype.scrollIntoView = () => {}
  window.HTMLMediaElement.prototype.play = function play() { return Promise.resolve() }
  window.HTMLMediaElement.prototype.pause = function pause() {}
  // 离线 DOM 单测加载仓库内真实的形象脚本，用减少动态效果模式验证 SVG 表情与镜像。
  window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} })
  await import('../public/atolla-avatars/orbit.js')
  server = await createServer({
    server: { middlewareMode: true, hmr: false, watch: null },
    appType: 'custom',
    cacheDir: 'node_modules/.vite-landing-tests',
    optimizeDeps: { noDiscovery: true },
  })
  ;({ createRoot } = await import('react-dom/client'))
  ;({ default: Root } = await server.ssrLoadModule('/src/Root.tsx'))
  ;({ I18nProvider: Provider } = await server.ssrLoadModule('/src/i18n/I18nProvider.tsx'))
  ;({ reviewCommand } = await server.ssrLoadModule('/src/landing/commandReview.ts'))
})

beforeEach(async () => {
  window.history.replaceState({}, '', '/')
  localStorage.setItem('atolla-locale', 'zh')
  root = createRoot(query('#root'))
  await act(async () => { root.render(createElement(Provider, null, createElement(Root))) })
})
afterEach(async () => { await act(async () => { root.unmount() }) })
after(async () => { await server?.close(); dom?.window.close() })

test('the homepage preserves original anchors, documents and local media', () => {
  assert.equal(document.querySelectorAll('h1').length, 1)
  assert.match(query('h1').textContent, /一个人，一支 AI 团队/)
  const ids = [...document.querySelectorAll('[id]')].map(node => node.id)
  assert.equal(ids.length, new Set(ids).size)
  for (const id of ['leader', 'avatars', 'relay', 'pc-control', 'island', 'authorize', 'devices', 'engines', 'assistant']) query('#' + id)
  for (const link of document.querySelectorAll('a[href^="#"]')) query(link.hash)
  for (const link of document.querySelectorAll('a[href^="/docs/"]')) {
    for (const locale of ['zh','en']) {
      const file = 'src/docs/content/' + locale + '/' + link.pathname.split('/').at(-1) + '.md'
      assert.ok(existsSync(file), file)
    }
  }
  assertDesktopDownloadLinks()
  for (const image of document.querySelectorAll('img')) {
    const pathname = new URL(image.src).pathname
    assert.ok(existsSync('public' + pathname) || existsSync('.' + pathname), pathname)
  }
  assert.equal(document.querySelectorAll('link[href="/atolla-avatars/orbit.css"]').length, 1)
  assert.ok(existsSync('public/demo/atolla-pc.mp4'))
})

test('the hero play button opens the approved PC demo recording', async () => {
  const trigger = query('.try-link')
  assert.equal(trigger.tagName, 'BUTTON')
  assert.match(trigger.textContent, /体验演示/)
  assert.equal(document.querySelector('.demo-video'), null)
  await click('.try-link')
  const dialog = query('.demo-video [role="dialog"]')
  assert.equal(dialog.getAttribute('aria-modal'), 'true')
  assert.match(dialog.textContent, /产品演示/)
  const video = query('.demo-video video')
  assert.equal(new URL(video.currentSrc || video.src, window.location.href).pathname, '/demo/atolla-pc.mp4')
  assert.equal(video.getAttribute('playsinline'), '')
  await click('.demo-video__close')
  assert.equal(document.querySelector('.demo-video'), null)
  await click('.try-link')
  await act(async () => {
    window.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
  })
  assert.equal(document.querySelector('.demo-video'), null)
})

test('both installation guides point to the same full desktop release', () => {
  for (const locale of ['zh', 'en']) {
    const guide = readFileSync('src/docs/content/' + locale + '/2-1-install.md', 'utf8')
    assert.ok(guide.includes(DESKTOP_RELEASE), locale)
    assert.ok(guide.includes('Atolla-0.7.6-mac-arm64.dmg'), locale)
    assert.ok(!guide.includes('/releases/latest'), locale)
  }
})

test('Lumi switches character, conversation, and live avatar state', async () => {
  assert.equal(query('.hero-character').dataset.role, 'echo')
  assert.equal(query('.lumi-model .atolla-avatar').dataset.role, 'echo')
  assert.equal(query('.crew [aria-pressed=true]').dataset.agent, 'echo')
  assert.equal(query('link[rel=preload][as=image]').getAttribute('href'), '/atolla-avatars/assets/echo.webp')
  assert.equal(document.querySelectorAll('.hero-stage .orbit').length, 1)
  assert.equal(document.querySelectorAll('.workbench .lumi-portrait').length, 5)
  assert.equal(query('.hero-character .orbit').dataset.facing, 'left')
  assert.ok(query('.hero-character .eyes path').getAttribute('d'))
  await click('.crew [data-agent="prism"]')
  assert.equal(query('.chat-who strong').textContent, 'Prism')
  assert.equal(query('.chat-action').hash, '#authorize')
  assert.equal(query('.hero-character').dataset.role, 'prism')
  await click('.hero-lumi')
  assert.equal(query('.hero-character').dataset.role, 'orbit')
  assert.equal(query('.chat-action').hash, '#assistant')
  assert.equal(document.querySelectorAll('.skins button').length, 15)
  assert.equal(document.querySelectorAll('.expressions button').length, 8)
  await click('.skins button:last-child')
  await click('.expressions button:first-child')
  assert.equal(query('.lumi-model .atolla-avatar').dataset.role, 'aegis')
  assert.equal(query('.lumi-model .atolla-avatar').dataset.state, 'idle')
})

test('Leader selection, two islands and iPhone approval share one command and result', async () => {
  assert.equal(query('.task-story').dataset.review, 'pending')
  await click('.job-picker button:last-child')
  assert.equal(query('.mobile-command code').textContent, 'npm run build')
  await click('.mac-island')
  assert.equal(query('#mac-events').hidden, false)
  assert.equal(query('#mac-events code').textContent, 'npm run build')
  await click('.live-island')
  assert.match(query('#live-detail').textContent, /构建产物/)
  await click('.review-decisions button:first-child')
  assert.equal(query('.task-story').dataset.review, 'declined')
  assert.match(query('.dispatch-result').textContent, /未运行/)
  await click('.phone-replay')
  await click('.review-decisions button:last-child')
  assert.equal(query('.task-story').dataset.review, 'approved')
  assert.match(query('.dispatch-result').textContent, /构建成功/)
  assert.match(query('.live-island').textContent, /已完成/)
  await click('.job-picker button:first-child')
  assert.equal(query('.mobile-command code').textContent, 'npm run test')
  assert.equal(query('.task-story').dataset.review, 'pending')
})
test('a second decision cannot override a resolved command', () => {
  assert.equal(reviewCommand('approved','deny'), 'approved')
  assert.equal(reviewCommand('declined','allow'), 'declined')
  assert.equal(reviewCommand('declined','replay'), 'pending')
})
test('demo calls and lamp controls are local, reversible and accessible', async () => {
  await click('.call-switch')
  assert.equal(query('.call-switch').getAttribute('aria-pressed'), 'true')
  await click('.lamp-control button')
  assert.equal(query('#assistant').dataset.dimmed, 'true')
  await click('.lamp-control button')
  assert.equal(query('#assistant').dataset.dimmed, 'false')
  await click('.call-switch')
  assert.equal(document.querySelector('.transcript'), null)
})
test('sample key is revocable and can only select a worker', async () => {
  assert.equal(query('.access-pass').dataset.granted,'true')
  await click('.pass-actions button:last-child')
  assert.equal(query('.access-pass').dataset.granted,'false')
  assert.match(query('.pass-code').textContent, /无法访问/)
  await click('.pass-actions button:first-child')
  await click('.pass-actions button:last-child')
  assert.equal(query('.pass-owner strong').textContent, 'Prism')
  assert.equal(query('.access-pass').dataset.granted,'true')
})
test('mobile navigation and language switching keep the current interaction', async () => {
  await click('.job-picker button:last-child')
  await click('.site-nav__burger')
  assert.equal(query('#nav-drawer').hidden,false)
  await click('.site-nav__drawer-lang button:last-child')
  await act(async () => { await wait(380) })
  assert.equal(query('#nav-drawer').hidden,true)
  assert.equal(document.documentElement.lang,'en')
  assert.match(query('h1').textContent,/One AI team/)
  assertDesktopDownloadLinks()
  await click('.message-notice')
  assert.match(query('.island-message').textContent,/Speed up the homepage/)
  await click('.island-message button')
  assert.equal(query('.mobile-command code').textContent,'npm run build')
  assert.doesNotMatch(query('main').textContent, /[\u4e00-\u9fff]/u)
  await click('.try-link')
  assert.match(query('.try-link').textContent, /Try the demo/)
  assert.match(query('.demo-video').textContent, /Product demo/)
  assert.equal(query('.demo-video__close').getAttribute('aria-label'), 'Close demo')
  assert.doesNotMatch(query('.demo-video').textContent, /[\u4e00-\u9fff]/u)
  await click('.demo-video__close')
})

test('a documentation link opens the correct article and the header navigates back', async () => {
  await click('#relay .relay-guides a:first-child')
  assert.equal(window.location.pathname, '/docs/2-3-relay-pairing')
  // 文档独立分包。只在模块实际载入后检查内容，避免把 Suspense 占位当成文档。
  await act(async () => { await server.ssrLoadModule('/src/docs/DocsPage.tsx') })
  assert.match(query('.docs-article').textContent, /部署中继/)
  await click('.site-nav__center a[href="/#leader"]')
  assert.equal(window.location.pathname, '/')
  assert.equal(window.location.hash, '#leader')
  assert.match(document.title, /一支 AI 团队/)
  assert.ok(query('#leader'))
})

test('Vercel serves the Vite bundle and deep docs routes without rewriting missing assets', () => {
  const config = JSON.parse(readFileSync('vercel.json','utf8'))
  assert.equal(config.framework, 'vite')
  assert.equal(config.outputDirectory, 'dist')
  for (const source of ['/docs', '/docs/:path*']) {
    assert.ok(config.rewrites.some(rule => rule.source === source && rule.destination === '/index.html'))
  }
  assert.ok(!config.rewrites.some(rule => rule.source === '/(.*)'))
  const immutable = config.headers.filter(rule => rule.headers.some(header => header.value.includes('immutable')))
  assert.deepEqual(immutable.map(rule => rule.source), ['/assets/:path*'])
})

test('the hero, voice transcript and phone follow the same task across decisions', async () => {
  await click('.call-switch')
  assert.match(query('.transcript').textContent, /npm run test/)
  await click('.job-picker button:last-child')
  assert.equal(query('.sample-chat code').textContent, 'npm run build')
  assert.match(query('.transcript').textContent, /npm run build/)
  await click('.command-notice')
  assert.equal(query('#live-detail').hidden, false)
  await click('.review-decisions button:last-child')
  assert.match(query('.transcript').textContent, /构建成功/)
  assert.match(query('.chat-answer').textContent, /构建成功/)
  await click('.phone-replay')
  await click('.review-decisions button:first-child')
  assert.match(query('.transcript').textContent, /命令未执行/)
  assert.match(query('.chat-answer').textContent, /命令未执行/)
})

test('Lumi measures the last mouse position once per frame and ignores touch scrolling', async context => {
  const hero = query('.hero-character .orbit')._orbit
  const pending = new Map()
  let serial = 0
  context.mock.method(window, 'requestAnimationFrame', callback => {
    pending.set(++serial, callback)
    return serial
  })
  context.mock.method(window, 'cancelAnimationFrame', id => pending.delete(id))
  context.mock.method(hero, 'canLook', () => true)
  const measure = context.mock.method(hero.el, 'getBoundingClientRect', () => ({
    left: 0, top: 0, width: 200, height: 200,
  }))
  function move(clientX, pointerType = 'mouse') {
    const event = new window.MouseEvent('pointermove', { clientX, clientY: 100 })
    Object.defineProperty(event, 'pointerType', { value: pointerType })
    window.dispatchEvent(event)
  }
  move(100, 'touch')
  assert.equal(pending.size, 0)
  for (let position = 1; position <= 120; position++) move(position)
  assert.equal(pending.size, 1)
  assert.equal(measure.mock.callCount(), 0)
  const [paint] = pending.values()
  pending.clear()
  paint()
  assert.equal(measure.mock.callCount(), 1)
  assert.equal(hero.face.style.getPropertyValue('--gx'), '-2.40px')
  move(50)
  document.documentElement.dispatchEvent(new window.Event('pointerleave'))
  assert.equal(pending.size, 0)
  assert.equal(hero.face.style.getPropertyValue('--gx'), '')
})

test('the static reflection and animated foreground switch to the same Lumi', async () => {
  for (const role of ['echo', 'purr', 'prism', 'orbit', 'echo']) {
    assert.equal(query('.hero-stage').dataset.mascot, role)
    assert.equal(query('.hero-reflection img').src, query('.hero-character .skin img').src)
    await click('.hero-lumi')
  }
})

test('the Lumi gallery excludes Spark and preserves both eyes on each remaining portrait', async () => {
  const portraits = document.querySelectorAll('.skins .lumi-portrait')
  assert.equal(portraits.length, 15)
  assert.equal(document.querySelectorAll('.skins svg path').length, portraits.length * 2)
  const roles = new Set()
  for (const portrait of portraits) {
    const role = portrait.dataset.role
    roles.add(role)
    const paths = [...portrait.querySelectorAll('path')].map(path => path.getAttribute('d'))
    assert.equal(portrait.querySelector('svg').getAttribute('viewBox'), '0 0 1000 1000')
    assert.deepEqual(paths, window.OrbitAvatar.expressionFor(role, 'idle'))
    assert.ok(paths.every(path => path.startsWith('M') && !path.includes('NaN')))
    assert.ok(portrait.querySelector('img').src.endsWith('/' + role + '.webp'))
    assert.equal(portrait.querySelector('canvas, .orbit'), null)
  }
  assert.equal(roles.size, portraits.length)
  assert.equal(roles.has('spark'), false)
  assert.equal(roles.has('bloom'), true)
  const count = document.querySelectorAll('.orbit').length
  await click('.skins button:last-child')
  assert.equal(query('.lumi-model .atolla-avatar').dataset.role, 'aegis')
  assert.equal(document.querySelectorAll('.orbit').length, count)
})

test('Bloom faces right in the gallery and the selected preview', async () => {
  const gallery = query('.skins')
  const styles = readFileSync('src/landing/ownership.css', 'utf8')
  const snapshot = new JSDOM('<style>' + styles + '</style>' + gallery.outerHTML)
  try {
    const portraits = snapshot.window.document.querySelectorAll('.lumi-portrait')
    for (const portrait of portraits) {
      const transform = snapshot.window.getComputedStyle(portrait).transform
      assert.equal(transform === 'scaleX(-1)', portrait.dataset.role === 'bloom', portrait.dataset.role)
    }
  } finally {
    snapshot.window.close()
  }
  await click('.skins button:has([data-role="bloom"])')
  const preview = query('.lumi-model .orbit')
  assert.equal(preview.dataset.variant, 'bloom')
  assert.equal(preview.dataset.facing, 'right')
  assert.equal(preview.dataset.mirror, 'true')
})

test('iPhone lock screen opens a message or approval without implicitly authorizing a command', async () => {
  assert.equal(query('.phone-display').dataset.panel, 'compact')
  assert.equal(query('.lock-clock strong').textContent, '9:41')
  query('.phone-status svg')
  assert.equal(query('#live-detail').hidden, true)
  assert.equal(query('.command-notice code').textContent, 'npm run test')
  await click('.message-notice')
  assert.equal(query('.message-notice').getAttribute('aria-expanded'), 'true')
  assert.match(query('#live-detail').textContent, /登录页/)
  assert.equal(document.querySelector('#live-detail .review-decisions'), null)
  await click('.island-message button')
  assert.equal(query('.live-island').getAttribute('aria-expanded'), 'true')
  assert.equal(query('.command-notice').getAttribute('aria-expanded'), 'true')
  assert.equal(query('.task-story').dataset.review, 'pending')
  await act(async () => {
    query('.live-island').dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
  })
  assert.equal(query('#live-detail').hidden, true)
  await click('.command-notice')
  await click('.review-decisions button:last-child')
  assert.equal(query('.task-story').dataset.review, 'approved')
  assert.match(query('.command-notice').textContent, /已完成/)
  assert.match(query('.message-notice').textContent, /已通过回归测试/)
  await click('.job-picker button:last-child')
  assert.equal(query('.phone-display').dataset.panel, 'compact')
  assert.equal(query('.command-notice code').textContent, 'npm run build')
  await click('.live-island')
  assert.equal(query('.mobile-command code').textContent, 'npm run build')
  await click('.review-decisions button:first-child')
  assert.match(query('.message-notice').textContent, /没有执行/)
  await click('.phone-replay')
  assert.equal(query('.task-story').dataset.review, 'pending')
  assert.equal(query('.phone-display').dataset.panel, 'approval')
})

async function changeField(selector, value) {
  const field = query(selector)
  // 用原生 setter 模拟输入事件，让 React 的受控字段按正常流程提交。
  const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value').set
  await act(async () => {
    setter.call(field, value)
    field.dispatchEvent(new window.Event(field.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }))
  })
}

test('desktop search and groups filter conversations without replacing the hero', async () => {
  const hero = query('.hero-character .orbit')._orbit
  const rows = () => [...document.querySelectorAll('.desk-recent .agent-row')].map(row => row.dataset.agent)
  assert.deepEqual(rows(), ['purr', 'prism', 'orbit'])
  await changeField('.desk-search input', 'Cursor')
  assert.deepEqual(rows(), ['prism'])
  await changeField('.desk-groups select', 'personal')
  assert.deepEqual(rows(), [])
  await click('.reset-filters')
  await changeField('.desk-groups select', 'dev')
  assert.deepEqual(rows(), ['purr', 'prism'])
  await click('.desk-toggle')
  assert.equal(query('.crew').dataset.collapsed, 'true')
  assert.deepEqual(rows(), ['purr', 'prism', 'orbit'])
  await click('.desk-toggle')
  assert.equal(query('.hero-character .orbit')._orbit, hero)
})

test('the desktop composer keeps notes local to a conversation and syncs the selected task with iPhone', async () => {
  const hero = query('.hero-character .orbit')._orbit
  await click('.desk-log summary')
  assert.equal(query('.desk-log').open, true)
  await changeField('.desk-model select', 'Claude Code')
  assert.equal(query('.desk-model select').value, 'Claude Code')
  await changeField('.desk-composer textarea', '请保留日志')
  await click('.desk-send')
  assert.equal(query('.desk-notes p').textContent, '请保留日志')
  assert.equal(query('.desk-send').disabled, true)
  assert.equal(query('.hero-character .orbit')._orbit, hero)
  assert.equal(query('.task-story').dataset.review, 'pending')
  await click('.crew [data-agent="purr"]')
  assert.equal(query('.desk-notes').textContent, '')
  await click('.crew [data-agent="echo"]')
  assert.equal(query('.desk-notes p').textContent, '请保留日志')
  await changeField('.desk-new select', 'npm run build')
  assert.equal(query('.desk-notes').textContent, '')
  assert.equal(query('.chat-action code').textContent, 'npm run build')
  assert.equal(query('.command-notice code').textContent, 'npm run build')
  assert.equal(query('.job-picker button:last-child').getAttribute('aria-pressed'), 'true')
})
