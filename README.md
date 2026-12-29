# Atolla 官网

React、TypeScript 和 Vite 构建的双语产品站。首页展示 Lumi、数字员工协作、手机审批、个人助手、授权 Key 和中继自部署。产品文档位于 `/docs`，按需加载。

## 本地开发

使用 Node.js 24 和 npm。在新的检出目录安装锁文件指定的依赖，然后启动开发服务。

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 4317
```

## 验证

```sh
npm test
npm run lint
npm run build
npm run preview -- --host 127.0.0.1
```

Node 测试在 jsdom 中挂载 React，覆盖任务派发、审批决策、语音场景、授权示例、Lumi、语言切换和文档往返。页面中的演示只使用本地状态，不会执行命令、获取麦克风权限或签发真实凭据。

## 部署

将仓库根目录作为 Vercel 项目根目录。`vercel.json` 使用 Vite 预设，执行 `npm run build`，输出 `dist`。仅将 `/docs` 及文档子路径改写至入口 HTML。带内容哈希的 `/assets/` 资源可以长期缓存，保留固定文件名的头像引擎和入口 HTML 按默认策略重新验证。

官网只托管静态资源。Atolla 中继服务部署在用户自己的服务器上，与官网部署相互独立。

[居家场景素材说明](./design/study.md)
