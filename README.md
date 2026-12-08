# @runforyou/laravel-go-mantine-admin-ui

Mantine v9 + Inertia v3 admin console design system, layouts, and UI components for [Laravel Go](https://go.laravel.com) applications.

[中文文档](README.zh-CN.md)

## Features

- **Design System & Theme Presets**: `compact`, `comfortable`, and `spacious` presets, 26 official Mantine brand palettes (`pale-purple`, `bright-blue`, `dark-pink`, etc.), neutral `slate` / `compactDark` palettes, CJK punctuation typography fix, light/dark semantic CSS variables, and independent font scaling (`default` / `large` / `xlarge`).
- **Admin Console Shells**:
  - `FrameLayout`: 52px top bar, brand square mark, 224px ↔ 56px collapsible sidebar with `localStorage` persistence, `⌘K` Spotlight page search, solid primary active items, and mobile drawer.
  - `UserMenu`: avatar popover with user profile, quick actions, 3-way color scheme switcher (`light` / `dark` / `auto`), optional font scale switcher, and logout.
  - `CenteredAuthLayout` / `SplitAuthLayout` and `ErrorPage`.
- **Admin Components**: `Page`, `StatCard`, `StatDeltaBadge`, `MetricStrip`, `FormSection`, `RowActions`, `StatusDot`, `TableCard`, `SecretInput`, `DescriptionList`, `EmptyState`, `AnchorLink`.
- **Inertia v3 Adapter**: `@runforyou/laravel-go-mantine-admin-ui/inertia` provides `InertiaProgress`, `InertiaBridge`, `InertiaFlashBridge`, and `useInertiaRouterAdapter`.

## Installation

```bash
bun add github:runforyou-ai/laravel-go-mantine-admin-ui#v0.1.0
```

Peer dependencies:

```bash
bun add @mantine/core @mantine/hooks @mantine/modals @mantine/notifications @mantine/nprogress @mantine/spotlight @tabler/icons-react @inertiajs/react react react-dom
```

## Quick Start

```tsx
import "@runforyou/laravel-go-mantine-admin-ui/styles.css"
import { createUiTheme, UIProvider } from "@runforyou/laravel-go-mantine-admin-ui"
import { InertiaProgress } from "@runforyou/laravel-go-mantine-admin-ui/inertia"

const theme = createUiTheme({
  preset: "compact",
  primary: "pale-purple",
  datetimeFormat: "MM/DD HH:mm",
})

// Inside createInertiaApp setup():
<UIProvider theme={theme} colorSchemeKey="admin-color-scheme">
  <InertiaProgress />
  <App {...props} />
</UIProvider>
```
