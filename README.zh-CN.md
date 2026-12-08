# @runforyou/laravel-go-mantine-admin-ui

面向 [Laravel Go](https://go.laravel.com) + Inertia v3 + Mantine v9 管理控制台的设计系统、布局壳层与高频业务组件包。

## 核心能力

- **主题与色板体系**：内置 `compact`（紧凑后台）、`comfortable`（舒展工作台）、`spacious`（宽松展示）三套密度预设，26 种品牌预设色（`pale-purple`、`bright-blue`、`dark-pink` 等），冷灰 `slate` / `compactDark` 中性色板、中文全角标点修正、亮暗语义 CSS 变量及独立字号倍率档位。
- **后台壳层**：
  - `FrameLayout`：52px 顶栏、品牌首字方块徽标、224px ↔ 56px 可折叠侧栏（持久化至 `localStorage`）、`⌘K` 页面搜索（Spotlight）、浅底图标 + 主色实底白字高亮与移动端抽屉；
  - `UserMenu`：头像下拉面板，内置用户信息、快捷操作项、亮色/暗色/跟随系统三段切换、可选字号档位切换与退出登录；
  - `CenteredAuthLayout` / `SplitAuthLayout` 与 `ErrorPage`。
- **高频页面组件**：`Page`、`StatCard`、`StatDeltaBadge`、`MetricStrip`、`FormSection`、`RowActions`、`StatusDot`、`TableCard`、`SecretInput`、`DescriptionList`、`EmptyState`、`AnchorLink`。
- **Inertia v3 集成**：子入口 `@runforyou/laravel-go-mantine-admin-ui/inertia` 提供 `InertiaProgress`、`InertiaBridge`、`InertiaFlashBridge` 与 `useInertiaRouterAdapter`。

## 安装

```bash
bun add github:runforyou-ai/laravel-go-mantine-admin-ui#v0.1.0
```

## 快速上手

```tsx
import "@runforyou/laravel-go-mantine-admin-ui/styles.css"
import { createUiTheme, UIProvider } from "@runforyou/laravel-go-mantine-admin-ui"
import { InertiaProgress } from "@runforyou/laravel-go-mantine-admin-ui/inertia"

const theme = createUiTheme({
  preset: "compact",
  primary: "pale-purple",
  datetimeFormat: "MM/DD HH:mm",
})

// 在 createInertiaApp 的 setup() 中：
<UIProvider theme={theme} colorSchemeKey="admin-color-scheme">
  <InertiaProgress />
  <App {...props} />
</UIProvider>
```
