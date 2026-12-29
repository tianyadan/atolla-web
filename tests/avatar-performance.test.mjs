import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { Script } from 'node:vm'
import { setImmediate as flush } from 'node:timers/promises'
import { JSDOM } from 'jsdom'

const runtime = new Script(readFileSync('public/atolla-avatars/orbit.js', 'utf8'))

function setup(context, { threaded = false } = {}) {
  const dom = new JSDOM('<script src="/atolla-avatars/orbit.js"></script>', {
    url: 'https://atolla.example/', pretendToBeVisual: true, runScripts: 'outside-only',
  })
  const { window } = dom
  const { document } = window
  const callbacks = new Map()
  let serial = 0
  window.requestAnimationFrame = callback => {
    callbacks.set(++serial, callback)
    return serial
  }
  window.cancelAnimationFrame = id => callbacks.delete(id)
  const motion = new window.EventTarget()
  motion.matches = false
  window.matchMedia = () => motion
  let observeVisibility, observeSize
  window.IntersectionObserver = class {
    constructor(callback) { observeVisibility = callback }
    observe() {}
    unobserve() {}
  }
  window.ResizeObserver = class {
    constructor(callback) { observeSize = callback }
    observe() {}
    unobserve() {}
  }
  window.devicePixelRatio = 2
  // 记录真实调度器发出的绘图指令。单测不依赖本机图形驱动，也不把指令次数当作帧率。
  const counter = { paints: 0, fills: 0, strokes: 0, writes: 0, masks: 0, surfaceFills: 0 }
  const compositing = []
  const gradient = () => ({ addColorStop() {} })
  const drawing = {
    createRadialGradient: gradient, createLinearGradient: gradient,
    globalCompositeOperation: 'source-over',
    save() { compositing.push(this.globalCompositeOperation) },
    restore() { this.globalCompositeOperation = compositing.pop() },
    setTransform() {}, moveTo() {}, beginPath() {}, lineTo() {},
    quadraticCurveTo() {}, bezierCurveTo() {}, closePath() {}, clip() {}, ellipse() {},
    drawImage() { if (this.globalCompositeOperation === 'destination-in') counter.masks++ },
    fillRect() {}, clearRect() { counter.paints++ },
    fill() {
      counter.fills++
      if (this.globalCompositeOperation === 'source-atop') counter.surfaceFills++
    },
    stroke() { counter.strokes++ },
  }
  window.HTMLCanvasElement.prototype.getContext = () => drawing
  const original = window.Element.prototype.setAttribute
  window.Element.prototype.setAttribute = function (name, value) {
    counter.writes++
    return original.call(this, name, value)
  }
  const workers = []
  if (threaded) {
    Object.defineProperty(document, 'currentScript', { value: document.querySelector('script') })
    window.HTMLCanvasElement.prototype.transferControlToOffscreen = () => ({ getContext: () => drawing })
    window.createImageBitmap = async () => ({ width: 512, close() {} })
    window.Worker = class {
      messages = []
      terminated = false
      constructor(url) {
        assert.equal(url, 'https://atolla.example/atolla-avatars/orbit.js')
        workers.push(this)
      }
      postMessage(data) { this.messages.push(data) }
      terminate() { this.terminated = true }
    }
  }
  runtime.runInContext(dom.getInternalVMContext())
  const Engine = window.OrbitAvatar
  const instances = []
  context.after(async () => {
    for (const instance of instances) instance.destroy()
    await flush()
    assert.equal(callbacks.size, 0)
    window.close()
  })
  function avatar(variant, size, state = 'idle', detail = false) {
    const host = document.createElement('span')
    document.body.appendChild(host)
    const instance = new Engine(host, { size, variant, state, detail, priority: true })
    Object.defineProperties(instance.image, { complete: { value: true }, naturalWidth: { value: 512 } })
    instances.push(instance)
    return instance
  }
  function frame(index) {
    const pending = [...callbacks.values()]
    callbacks.clear()
    for (const callback of pending) callback(1000 + index * 1000 / 30)
  }
  const visible = (isIntersecting, list = instances) => observeVisibility(
    list.map(instance => ({ target: instance.el, isIntersecting })),
  )
  const resize = (instance, width) => observeSize([{ target: instance.el, contentRect: { width } }])
  return { window, Engine, frame, avatar, visible, resize, counter, callbacks, motion, workers }
}

test('five moving Lumi retain their paths and share one clock without per-frame DOM mutations', async context => {
  const { avatar, visible, frame, counter, callbacks, Engine, resize } = setup(context)
  const hero = avatar('orbit', 512)
  avatar('purr', 72)
  avatar('echo', 72)
  avatar('prism', 72)
  const reply = avatar('purr', 56, 'replying')
  await flush()
  assert.equal(callbacks.size, 0)
  visible(true)
  await flush()
  assert.equal(Engine.fluidStats().canvases, 5)
  const initialWrites = counter.writes
  const initialPaints = counter.paints
  for (let index = 0; index < 90; index++) {
    assert.equal(callbacks.size, 1)
    frame(index)
  }
  assert.equal(counter.writes, initialWrites)
  assert.equal(counter.paints - initialPaints, 450)
  // 四款丝带头像各自三条带、两道流光。Echo 的壳面和两个耳罩只需要三次填充、三次描边。
  assert.ok(counter.fills >= 90 * (4 * 6 + 3))
  assert.ok(counter.strokes >= 90 * (4 * 7 + 3))
  assert.ok(counter.masks >= 450)
  assert.ok(Math.abs(hero.phase - (.05 + 89 * .62 / 30)) < 1e-6)
  assert.ok(reply.phase > hero.phase)
  assert.equal(hero.canvas.width, 1024)
  resize(hero, 253)
  await flush()
  assert.equal(hero.canvas.width, 506)
  const unchangedPaints = counter.paints
  visible(false, [reply])
  await flush()
  assert.equal(counter.paints, unchangedPaints)
  assert.equal(Engine.fluidStats().canvases, 4)
  visible(false)
  await flush()
  assert.equal(Engine.fluidStats().bufferBytes, 0)
  assert.equal(callbacks.size, 0)
})

test('hidden, reduced motion and offline states release drawing buffers and keep the face', async context => {
  const { window, avatar, visible, frame, motion, callbacks, Engine } = setup(context)
  const hero = avatar('orbit', 512)
  const studio = avatar('purr', 288, 'thinking', true)
  visible(true)
  await flush()
  frame(1)
  assert.equal(studio.el.dataset.tier, 'full')
  assert.equal(studio.canvas.width, 320)
  for (const hidden of [true, false]) {
    Object.defineProperty(window.document, 'hidden', { configurable: true, value: hidden })
    window.document.dispatchEvent(new window.Event('visibilitychange'))
    await flush()
    assert.equal(Engine.fluidStats().canvases, hidden ? 0 : 2)
    assert.equal(callbacks.size, hidden ? 0 : 1)
  }
  motion.matches = true
  motion.dispatchEvent(new window.Event('change'))
  await flush()
  assert.equal(Engine.fluidStats().bufferBytes, 0)
  assert.equal(hero.image.style.visibility, '')
  assert.ok(hero.face.querySelector('path').getAttribute('d'))
  motion.matches = false
  motion.dispatchEvent(new window.Event('change'))
  hero.setState('offline')
  await flush()
  assert.equal(hero.el.dataset.tier, 'static')
  assert.equal(studio.el.dataset.tier, 'full')
  assert.equal(Engine.fluidStats().canvases, 1)
})

test('the hero worker skips queued frames, keeps the newest pose and recovers on failure', async context => {
  const { avatar, frame, visible, workers, resize, counter, callbacks } = setup(context, { threaded: true })
  const hero = avatar('echo', 512)
  visible(true)
  await flush()
  assert.equal(workers.length, 1)
  const worker = workers[0]
  resize(hero, 256)
  await flush()
  for (let index = 0; index < 30; index++) frame(index)
  assert.equal(worker.messages.length, 1)
  assert.equal(counter.paints, 0)
  // 同一份运行时进入 Worker 环境，验证绘制和回执，不依赖页面或 DOM。
  const thread = { postMessage: message => worker.onmessage({ data: message }) }
  runtime.runInNewContext(thread)
  thread.onmessage({ data: worker.messages[0] })
  assert.equal(counter.paints, 1)
  assert.equal(counter.masks, 1)
  frame(30)
  assert.equal(worker.messages.length, 2)
  assert.equal(worker.messages[1].phase, hero.phase)
  assert.equal(worker.messages[1].pixels, 512)
  thread.onmessage({ data: worker.messages[1] })
  assert.equal(worker.messages[0].canvas.width, 512)
  worker.onerror()
  await flush()
  assert.equal(worker.terminated, true)
  assert.equal(workers.length, 1)
  assert.equal(hero.el.dataset.tier, 'lite')
  const { paints, masks } = counter
  frame(31)
  assert.equal(counter.paints, paints + 1)
  assert.equal(counter.masks, masks + 1)
  visible(false)
  await flush()
  assert.equal(callbacks.size, 0)
})

test('Echo masks every foreground frame and limits full-mode highlights to the original image', async context => {
  const { avatar, visible, counter, frame, Engine } = setup(context)
  const hero = avatar('echo', 512)
  const studio = avatar('echo', 288, 'working', true)
  visible(true)
  await flush()
  assert.equal(hero.el.dataset.tier, 'lite')
  assert.equal(studio.el.dataset.tier, 'full')
  assert.equal(hero.image.style.visibility, '')
  assert.equal(studio.image.style.visibility, 'hidden')
  assert.equal(studio.tapEar('left'), true)
  const { masks, surfaceFills, writes } = counter
  for (let index = 0; index < 60; index++) frame(index)
  assert.equal(counter.masks - masks, 60)
  assert.equal(counter.surfaceFills - surfaceFills, 60 * 3)
  assert.equal(counter.writes, writes)
  assert.equal(Engine.fluidStats().canvases, 2)
  visible(false)
  await flush()
  assert.equal(Engine.fluidStats().bufferBytes, 0)
})
