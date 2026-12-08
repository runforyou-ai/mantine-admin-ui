// FrameLayout：顶栏加可折叠侧栏的管理台主外壳（52px 顶栏、224px/56px 侧栏、⌘K 页面搜索与移动端抽屉）。

import {
  ActionIcon,
  AppShell,
  Badge,
  Box,
  Burger,
  CloseButton,
  Drawer,
  Group,
  Kbd,
  Menu,
  NavLink,
  ScrollArea,
  ThemeIcon,
  Tooltip,
  UnstyledButton,
  useMantineTheme,
} from "@mantine/core"
import { useMediaQuery, useOs } from "@mantine/hooks"
import { Spotlight, type SpotlightActionData, spotlight } from "@mantine/spotlight"
import {
  IconChevronRight,
  IconLayoutSidebarLeftCollapse,
  IconLayoutSidebarLeftExpand,
  IconSearch,
} from "@tabler/icons-react"
import { type CSSProperties, type ReactNode, useEffect, useMemo, useState } from "react"
import { NewVersionNotice, type NewVersionNoticeProps } from "../components/new-version-notice"
import { normalizePath, UILink, useUIRouter } from "../router/context"
import { Icon } from "../theme/icons"
import { layoutMetrics } from "../theme/theme"

const headerHeight = 52
const navbarWidth = 224
const navbarCollapsedWidth = 56

/** 侧栏导航菜单项。 */
export interface NavMenuItem {
  id: string
  title: string
  /** 目标路径；分组项可省略。 */
  path?: string
  /** 图标名称（对应 IconsProvider 中的注册名）或直接传入图标元素。 */
  icon?: string | ReactNode
  /** 仅精确匹配 path 时高亮，适用于首页（如 /admin）。 */
  exact?: boolean
  /** 右侧角标数字或文本。 */
  badge?: number | string
  children?: readonly NavMenuItem[]
}

export interface FrameLayoutProps {
  /** 顶栏左侧显示的产品或站点名称。 */
  title?: string
  /** 当前页面标题；传入后自动同步 document.title 为“页面标题 - 站点名”。 */
  pageTitle?: string
  /** 顶栏左侧品牌图标；默认使用 title 首字方块。 */
  logo?: ReactNode
  /** 点击品牌标志跳转的首页地址，默认 "/"。 */
  homeHref?: string
  /** 侧栏菜单数据（调用方按权限过滤后传入）。 */
  menu: readonly NavMenuItem[]
  /** 顶栏右侧用户菜单（通常为 UserMenu）。 */
  user?: ReactNode
  /** 顶栏右侧全局操作按钮。 */
  actions?: ReactNode
  /** 是否开启侧栏顶部的 ⌘K 页面搜索，默认 true。 */
  search?: boolean
  /** 内容区最大宽度（像素），默认铺满。 */
  maxWidth?: number
  /** 内容区顶部通栏提示（例如告警横幅或代为登录提示）。 */
  banner?: ReactNode
  /** 保存侧栏折叠状态的 localStorage 键名。 */
  collapseStorageKey?: string
  /** 新版本检测配置；传入后在发现新版本时于右下角提示刷新。 */
  versionNotice?: NewVersionNoticeProps
  children: ReactNode
}

function readCollapsed(key: string): boolean {
  if (typeof window === "undefined") return false
  try {
    return window.localStorage.getItem(key) === "1"
  } catch {
    return false
  }
}

function writeCollapsed(key: string, collapsed: boolean): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(key, collapsed ? "1" : "0")
  } catch {
    // 忽略存储受限异常。
  }
}

function matchPath(current: string, item: NavMenuItem): boolean {
  if (!item.path) return false
  const target = normalizePath(item.path)
  if (item.exact) return current === target
  return current === target || current.startsWith(`${target}/`)
}

function resolveActiveIds(items: readonly NavMenuItem[], current: string): string[] {
  for (const item of items) {
    if (item.children?.length) {
      const sub = resolveActiveIds(item.children, current)
      if (sub.length > 0) return [item.id, ...sub]
    }
    if (matchPath(current, item)) return [item.id]
  }
  return []
}

function flattenPages(
  items: readonly NavMenuItem[],
  trail: string[] = [],
  parentIcon?: string | ReactNode,
): { item: NavMenuItem; trail: string[]; icon?: string | ReactNode }[] {
  return items.flatMap((item) => {
    const icon = item.icon ?? parentIcon
    if (item.children?.length) {
      return flattenPages(item.children, [...trail, item.title], icon)
    }
    return item.path ? [{ item, trail, icon }] : []
  })
}

function renderIcon(icon: string | ReactNode | undefined, size: number, stroke = 1.5): ReactNode {
  if (!icon) return <Icon name="apps" size={size} stroke={stroke} />
  if (typeof icon === "string") return <Icon name={icon} size={size} stroke={stroke} />
  return icon
}

/** 顶栏加可折叠侧栏的管理台主外壳。 */
export function FrameLayout({
  title,
  pageTitle,
  logo,
  homeHref = "/",
  menu,
  user,
  actions,
  search = true,
  maxWidth,
  banner,
  collapseStorageKey = "admin-ui-sidebar-collapsed",
  versionNotice,
  children,
}: FrameLayoutProps): ReactNode {
  const theme = useMantineTheme()
  const m = layoutMetrics(theme)
  const router = useUIRouter()
  const narrow = useMediaQuery("(max-width: 47.99em)", false)
  const [collapsedPref, setCollapsedPref] = useState(() => readCollapsed(collapseStorageKey))
  const [navOpen, setNavOpen] = useState(false)

  const currentPath = normalizePath(router.pathname)
  const active = useMemo(() => resolveActiveIds(menu, currentPath), [menu, currentPath])
  const collapsed = collapsedPref && !narrow

  useEffect(() => {
    setNavOpen(false)
  }, [currentPath, narrow])

  useEffect(() => {
    if (typeof document === "undefined") return
    const next = pageTitle && title ? `${pageTitle} - ${title}` : pageTitle || title
    if (next) document.title = next
  }, [pageTitle, title])

  const toggleCollapsed = () => {
    setCollapsedPref((prev) => {
      const next = !prev
      writeCollapsed(collapseStorageKey, next)
      return next
    })
  }

  const vars = { "--tn-header-height": `${headerHeight}px` } as CSSProperties
  const brandMark = logo ?? <span className="tn-brand-mark">{(title?.trim() || "T").slice(0, 1)}</span>

  return (
    <AppShell
      className="tn-shell"
      style={vars}
      header={{ height: headerHeight }}
      navbar={{
        width: collapsed ? navbarCollapsedWidth : navbarWidth,
        breakpoint: "sm",
        collapsed: { mobile: true },
      }}
      padding={0}
    >
      <AppShell.Header className="tn-header">
        <div className="tn-header-inner">
          <div className="tn-header-start">
            <Burger
              hiddenFrom="sm"
              size="sm"
              opened={navOpen}
              onClick={() => setNavOpen((v) => !v)}
              aria-label={navOpen ? "关闭导航" : "打开导航"}
            />
            <ActionIcon
              visibleFrom="sm"
              size={32}
              aria-label={collapsed ? "展开侧栏" : "收起侧栏"}
              onClick={toggleCollapsed}
            >
              {collapsed ? (
                <IconLayoutSidebarLeftExpand size={18} stroke={1.5} />
              ) : (
                <IconLayoutSidebarLeftCollapse size={18} stroke={1.5} />
              )}
            </ActionIcon>
            <UILink href={homeHref} className="tn-brand">
              {brandMark}
              {title && <span className="tn-brand-title">{title}</span>}
            </UILink>
          </div>
          <Box style={{ flex: 1 }} />
          <Group gap="xs" wrap="nowrap" className="tn-header-end">
            {actions}
            {user}
          </Group>
        </div>
      </AppShell.Header>

      <AppShell.Navbar className="tn-navbar" aria-hidden={narrow || undefined} inert={narrow || undefined}>
        {search && <NavSearch collapsed={collapsed} />}
        <AppShell.Section grow component={ScrollArea} scrollbarSize={6} className="tn-navbar-scroll">
          <Nav menu={menu} active={active} collapsed={collapsed} />
        </AppShell.Section>
      </AppShell.Navbar>

      {narrow && (
        <Drawer
          opened={navOpen}
          onClose={() => setNavOpen(false)}
          position="left"
          size={260}
          padding={0}
          withCloseButton={false}
          classNames={{ content: "tn-nav-drawer-content", body: "tn-nav-drawer-body" }}
        >
          <div className="tn-nav-drawer">
            <div className="tn-nav-drawer-header">
              <UILink href={homeHref} className="tn-brand" onClick={() => setNavOpen(false)}>
                {brandMark}
                {title && <span className="tn-brand-title">{title}</span>}
              </UILink>
              <CloseButton size="sm" onClick={() => setNavOpen(false)} aria-label="关闭导航" />
            </div>
            {search && <NavSearch collapsed={false} onOpen={() => setNavOpen(false)} />}
            <ScrollArea className="tn-nav-drawer-scroll" scrollbarSize={6}>
              <Nav menu={menu} active={active} collapsed={false} onNavigate={() => setNavOpen(false)} />
            </ScrollArea>
          </div>
        </Drawer>
      )}

      <AppShell.Main>
        {banner}
        <div className="tn-frame-stage">
          <Box className="tn-content" p={m.contentPadding} maw={maxWidth}>
            {children}
          </Box>
        </div>
      </AppShell.Main>

      {search && <PageSearch menu={menu} />}
      {versionNotice && <NewVersionNotice {...versionNotice} />}
    </AppShell>
  )
}

function NavSearch({ collapsed, onOpen }: { collapsed: boolean; onOpen?: () => void }): ReactNode {
  const os = useOs()
  const shortcut = os === "macos" || os === "ios" ? "⌘ K" : "Ctrl K"
  const openSearch = () => {
    onOpen?.()
    spotlight.open()
  }
  if (collapsed) {
    return (
      <div className="tn-nav-search-rail">
        <Tooltip label={`搜索  ${shortcut}`} position="right">
          <UnstyledButton className="tn-nav-rail-item" aria-label="搜索页面" onClick={openSearch}>
            <IconSearch size={18} stroke={1.5} />
          </UnstyledButton>
        </Tooltip>
        <div className="tn-nav-divider" />
      </div>
    )
  }
  return (
    <div className="tn-nav-search-wrap">
      <UnstyledButton className="tn-nav-search" onClick={openSearch}>
        <IconSearch size={15} stroke={1.5} />
        <span>搜索</span>
        <Kbd size="xs" visibleFrom="sm">
          {shortcut}
        </Kbd>
      </UnstyledButton>
    </div>
  )
}

function PageSearch({ menu }: { menu: readonly NavMenuItem[] }): ReactNode {
  const router = useUIRouter()
  const actions = useMemo<SpotlightActionData[]>(
    () =>
      flattenPages(menu).map(({ item, trail, icon }) => ({
        id: item.id,
        label: item.title,
        description: trail.length > 0 ? trail.join(" / ") : undefined,
        leftSection: renderIcon(icon, 18, 1.5),
        onClick: () => {
          if (item.path) router.navigate(item.path)
        },
      })),
    [menu, router],
  )
  return (
    <Spotlight
      actions={actions}
      shortcut={["mod + K", "/"]}
      nothingFound="没有找到页面"
      highlightQuery
      limit={20}
      scrollable
      maxHeight={420}
      searchProps={{
        leftSection: <IconSearch size={16} stroke={1.5} />,
        placeholder: "搜索页面…",
      }}
    />
  )
}

function Nav({
  menu,
  active,
  collapsed,
  onNavigate,
}: {
  menu: readonly NavMenuItem[]
  active: string[]
  collapsed: boolean
  onNavigate?: () => void
}): ReactNode {
  if (collapsed) {
    return (
      <nav className="tn-nav tn-nav-collapsed" aria-label="主导航">
        {menu.map((item) => (
          <CollapsedItem key={item.id} item={item} active={active} />
        ))}
      </nav>
    )
  }
  return (
    <nav className="tn-nav" aria-label="主导航">
      {menu.map((item) => (
        <NavItemRow key={item.id} item={item} active={active} onNavigate={onNavigate} />
      ))}
    </nav>
  )
}

function NavItemRow({
  item,
  active,
  depth = 0,
  onNavigate,
}: {
  item: NavMenuItem
  active: string[]
  depth?: number
  onNavigate?: () => void
}): ReactNode {
  const isActive = active[depth] === item.id && active.length === depth + 1
  const inPath = active[depth] === item.id
  const [opened, setOpened] = useState(inPath)

  useEffect(() => {
    if (inPath) setOpened(true)
  }, [inPath])

  const leftIcon =
    depth === 0 ? (
      <ThemeIcon variant={isActive ? "white" : "light"} size={26} radius="sm">
        {renderIcon(item.icon, 16, 1.5)}
      </ThemeIcon>
    ) : item.icon ? (
      renderIcon(item.icon, 16, 1.5)
    ) : undefined

  const style = { "--tn-nav-depth": depth } as CSSProperties

  if (item.children?.length) {
    return (
      <NavLink
        component="button"
        className="tn-nav-item"
        classNames={{ children: "tn-nav-children" }}
        style={style}
        data-depth={depth}
        data-in-path={inPath || undefined}
        data-opened={opened || undefined}
        label={item.title}
        noWrap
        leftSection={leftIcon}
        rightSection={<IconChevronRight size={14} stroke={1.5} className="tn-nav-chevron" />}
        disableRightSectionRotation
        opened={opened}
        onChange={setOpened}
        childrenOffset={0}
      >
        {item.children.map((child) => (
          <NavItemRow key={child.id} item={child} active={active} depth={depth + 1} onNavigate={onNavigate} />
        ))}
      </NavLink>
    )
  }

  return (
    <NavLink
      component={UILink}
      href={item.path ?? "/"}
      className="tn-nav-item"
      style={style}
      data-depth={depth}
      label={item.title}
      noWrap
      leftSection={leftIcon}
      rightSection={
        item.badge !== undefined && item.badge !== 0 && item.badge !== "" ? (
          <Badge size="xs" radius="xl" variant={isActive ? "white" : "light"}>
            {item.badge}
          </Badge>
        ) : undefined
      }
      active={isActive}
      onClick={onNavigate}
    />
  )
}

function CollapsedItem({ item, active }: { item: NavMenuItem; active: string[] }): ReactNode {
  const router = useUIRouter()
  const isActive = active[0] === item.id
  const icon = renderIcon(item.icon, 20, 1.5)

  if (item.children?.length) {
    return (
      <Menu position="right-start" offset={10} trigger="click-hover" openDelay={60} closeDelay={150} width={200}>
        <Menu.Target>
          <UnstyledButton className="tn-nav-rail-item" data-active={isActive || undefined} aria-label={item.title}>
            {icon}
          </UnstyledButton>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Label>{item.title}</Menu.Label>
          {flattenPages(item.children).map(({ item: c }) => (
            <Menu.Item
              key={c.id}
              className="tn-nav-menu-item"
              data-active={active.includes(c.id) || undefined}
              leftSection={c.icon ? renderIcon(c.icon, 16, 1.5) : undefined}
              rightSection={
                c.badge !== undefined ? (
                  <Badge size="xs" variant="light" color="gray">
                    {c.badge}
                  </Badge>
                ) : undefined
              }
              onClick={() => {
                if (c.path) router.navigate(c.path)
              }}
            >
              {c.title}
            </Menu.Item>
          ))}
        </Menu.Dropdown>
      </Menu>
    )
  }

  return (
    <Tooltip label={item.title} position="right">
      <UILink
        href={item.path ?? "/"}
        className="tn-nav-rail-item"
        data-active={isActive || undefined}
        aria-label={item.title}
      >
        {icon}
      </UILink>
    </Tooltip>
  )
}
