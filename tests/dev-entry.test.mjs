import assert from 'node:assert/strict'
import { test } from 'node:test'
import { JSDOM } from 'jsdom'
import { createServer } from 'vite'

test('Vite serves the actual client entry and its versioned React dependencies', async context => {
  // 组件测试自行导入 createRoot，无法发现开发服务给浏览器返回的失效依赖地址。
  // 在独立缓存和临时端口上验证，不能让测试进程替换正在运行的开发服务的预构建文件。
  const server = await createServer({
    cacheDir: 'node_modules/.vite-entry-tests',
    server: { host: '127.0.0.1', port: 0, watch: null, hmr: false },
    logLevel: 'error',
  })
  context.after(() => server.close())
  await server.listen()
  const origin = 'http://127.0.0.1:' + server.httpServer.address().port
  const html = await fetch(origin)
  assert.equal(html.status, 200)
  const { document } = new JSDOM(await html.text(), { url: origin }).window
  const entry = document.querySelector('script[type="module"][src^="/src/"]')
  assert.ok(entry, 'Missing React entry script')

  const response = await fetch(entry.src)
  assert.equal(response.status, 200)
  const source = await response.text()
  const imports = [...source.matchAll(/(?:from|import)\s*["'](\/[^"']+)["']/g)].map(match => match[1])
  assert.ok(server.config.optimizeDeps.include.includes('react-dom/client'))
  assert.ok(imports.some(path => path.includes('react-dom_client.js')), 'Missing optimized React DOM client')

  // 保留 Vite 注入的版本参数。只检查无参数地址会漏掉 504 Outdated Optimize Dep。
  for (const path of new Set(imports)) {
    const dependency = await fetch(new URL(path, origin))
    assert.equal(dependency.status, 200, path + ' ' + dependency.statusText)
    assert.match(dependency.headers.get('content-type') ?? '', /javascript/, path)
    assert.ok((await dependency.text()).length > 0, path)
  }
})
