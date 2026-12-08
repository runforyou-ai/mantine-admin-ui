# @runforyou/mantine-admin-ui

Mantine v9 admin console design system, layouts, and UI components with an optional Inertia v3 adapter (works with Laravel Go, Laravel PHP, or any React router).

[中文文档](README.zh-CN.md)

## Features

- **Design System & Theme Presets**: `compact`, `comfortable`, and `spacious` presets, 26 official Mantine brand palettes (`pale-purple`, `bright-blue`, `dark-pink`, etc.), neutral `slate` / `compactDark` palettes, CJK punctuation typography fix, light/dark semantic CSS variables, and independent font scaling (`default` / `large` / `xlarge`).
- **Admin Console Shells**:
  - `FrameLayout`: 52px top bar, brand square mark, 224px ↔ 56px collapsible sidebar with `localStorage` persistence, `⌘K` Spotlight page search, solid primary active items, and mobile drawer.
  - `UserMenu`: avatar popover with user profile, quick actions, 3-way color scheme switcher (`light` / `dark` / `auto`), optional font scale switcher, and logout.
  - `CenteredAuthLayout` / `SplitAuthLayout` and `ErrorPage`.
- **Admin Components**: `Page`, `StatCard`, `StatDeltaBadge`, `MetricStrip`, `FormSection`, `RowActions`, `StatusDot`, `TableCard`, `SecretInput`, `DescriptionList`, `EmptyState`, `AnchorLink`.
- **Router Agnostic + Inertia v3 Subpath**: core entry accepts a 3-field `UIRouterAdapter` (`pathname`, `navigate`, `Link`), while `@runforyou/mantine-admin-ui/inertia` provides ready-to-use `InertiaProgress`, `InertiaBridge`, `InertiaFlashBridge`, and `useInertiaRouterAdapter`.

## Installation

```bash
bun add github:runforyou-ai/mantine-admin-ui#v0.1.0
```

Peer dependencies:

```bash
bun add @mantine/core @mantine/hooks @mantine/modals @mantine/notifications @mantine/nprogress @mantine/spotlight @tabler/icons-react react react-dom
# Optional for Inertia apps (Laravel Go / Laravel PHP):
bun add @inertiajs/react
```

## Quick Start

```tsx
import "@runforyou/mantine-admin-ui/styles.css"
import { createUiTheme, UIProvider } from "@runforyou/mantine-admin-ui"
import { InertiaProgress } from "@runforyou/mantine-admin-ui/inertia"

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
