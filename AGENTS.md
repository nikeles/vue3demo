# AGENTS.md

## 技术栈

Vue 3.5 + Vite 8 + TypeScript 6(strict) + Pinia 4 + @tanstack/vue-query + Element Plus + Tailwind 4 + Biome + Vitest

> TypeScript 固定 `~6.0.3`：`vue-tsc` 依赖的 `@volar/typescript` 目前 peer 要求 `<7`，等生态支持后可升到 TS 7（Go 原生编译器）。

## 结构约定

```
src/api        请求与类型，禁止写业务逻辑与 UI 状态
src/components/base     与业务无关的基础组件，禁止 import api / stores
src/components/business 业务组件
src/composables         组合式函数，统一 useXxx 命名
src/directives          自定义指令
src/router              路由表与守卫
src/stores              仅存放客户端状态
src/views               页面
```

## 硬性规则

- 服务端状态一律走 `@tanstack/vue-query`，禁止塞进 Pinia
- 客户端状态（token / 主题 / 菜单 / 侧边栏）才用 Pinia
- 禁止 `any`，不确定的类型用 `unknown` 再收窄
- 禁止 `v-if` 与 `v-for` 同时出现在一个元素上
- ECharts 实例禁止放进 `ref`，必须 `shallowRef` + `markRaw`（已封装在 `useChart`）
- axios 拦截器只做三件事：注入 token、401 清理登录态并跳转、业务错误码转 reject；禁止在拦截器里弹 toast
- 页面禁止直接 `echarts.init`，统一使用 `BaseChart`
- 表格分页与 loading 统一由 `ProTable` 接管

## 验证命令

```bash
pnpm typecheck   # vue-tsc --noEmit
pnpm lint        # biome check .
pnpm test:run    # vitest run
pnpm build       # typecheck + 生产构建
```

改动完成后必须让以上命令全部通过。

## Mock 与后端切换

- `VITE_USE_MOCK=true`：axios adapter 走 `src/api/mock.ts`，无需后端即可运行
- 关闭 mock：把 `.env.*` 里的 `VITE_USE_MOCK` 改为 `false`，并配置 `VITE_API_BASE` 指向真实网关
