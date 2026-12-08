// 应用根 Provider：统一装配 MantineProvider、原生质感引擎、视口同步、亮暗配色持久化、字号档位、图标表、通知与模态框。

import {
  localStorageColorSchemeManager,
  type MantineColorScheme,
  MantineProvider,
  type MantineThemeOverride,
} from "@mantine/core"
import { ModalsProvider } from "@mantine/modals"
import { Notifications, type NotificationsProps } from "@mantine/notifications"
import { type ReactNode, useMemo } from "react"
import { type UIRouterAdapter, UIRouterProvider } from "../router/context"
import { type AppFeelOptions, AppFeelSync } from "../theme/app-feel"
import { type FontScale, FontScaleProvider } from "../theme/font-scale"
import { type IconComponent, IconsProvider } from "../theme/icons"
import { themes, uiCssVariablesResolver } from "../theme/theme"
import { useViewportMatch, ViewportSync } from "../theme/viewport"

const MOBILE_QUERY = "(max-width: 47.99em), ((pointer: coarse) and (max-height: 500px))"

export interface UIProviderProps {
  /** createUiTheme 返回的主题，默认 compact。 */
  theme?: MantineThemeOverride
  /** 扩展或替换图标映射表。 */
  icons?: Record<string, IconComponent>
  /** 默认配色方案，默认 auto。 */
  defaultColorScheme?: MantineColorScheme
  /** 保存亮暗配色的 localStorage 键名。 */
  colorSchemeKey?: string
  /** 保存字号档位的 localStorage 键名；传入后在 UserMenu 中启用字号切换。 */
  fontScaleKey?: string
  /** 默认字号档位。 */
  defaultFontScale?: FontScale
  /** 原生应用质感配置，默认开启。 */
  appFeel?: boolean | AppFeelOptions
  /** 通知（toast）弹出位置，默认 "top-right"。 */
  notificationsPosition?: NotificationsProps["position"]
  /** 手机端通知位置；省略且桌面端在底部时自动切为 "top-center"。 */
  mobileNotificationsPosition?: NotificationsProps["position"]
  /** 路由适配器（Inertia 场景请使用 InertiaBridge）。 */
  router?: UIRouterAdapter
  /** 确认弹窗默认按钮文案。 */
  modalLabels?: { confirm: string; cancel: string }
  children: ReactNode
}

/** 管理台根 Provider。 */
export function UIProvider({
  theme = themes.compact,
  icons,
  defaultColorScheme = "auto",
  colorSchemeKey = "admin-ui-color-scheme",
  fontScaleKey,
  defaultFontScale = "default",
  appFeel = true,
  notificationsPosition = "top-right",
  mobileNotificationsPosition,
  router,
  modalLabels = { confirm: "确定", cancel: "取消" },
  children,
}: UIProviderProps): ReactNode {
  const isMobile = useViewportMatch(MOBILE_QUERY)
  const colorSchemeManager = useMemo(
    () => localStorageColorSchemeManager({ key: colorSchemeKey }),
    [colorSchemeKey],
  )
  const resolvedPosition: NotificationsProps["position"] = isMobile
    ? (mobileNotificationsPosition ??
      (notificationsPosition.startsWith("bottom") ? "top-center" : notificationsPosition))
    : notificationsPosition

  const content = (
    <FontScaleProvider storageKey={fontScaleKey} defaultFontScale={defaultFontScale}>
      <IconsProvider icons={icons}>
        <AppFeelSync options={appFeel} />
        <ViewportSync />
        <Notifications position={resolvedPosition} limit={4} className="tn-notifications" />
        <ModalsProvider labels={modalLabels} modalProps={{ zIndex: 260 }}>
          {children}
        </ModalsProvider>
      </IconsProvider>
    </FontScaleProvider>
  )

  return (
    <MantineProvider
      theme={theme}
      cssVariablesResolver={uiCssVariablesResolver}
      defaultColorScheme={defaultColorScheme}
      colorSchemeManager={colorSchemeManager}
    >
      {router ? <UIRouterProvider adapter={router}>{content}</UIRouterProvider> : content}
    </MantineProvider>
  )
}
