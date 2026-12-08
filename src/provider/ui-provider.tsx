// 应用根 Provider：统一装配 MantineProvider、主题变量解析、亮暗配色持久化、字号档位、图标表、通知与模态框。

import {
  localStorageColorSchemeManager,
  type MantineColorScheme,
  MantineProvider,
  type MantineThemeOverride,
} from "@mantine/core"
import { ModalsProvider } from "@mantine/modals"
import { Notifications } from "@mantine/notifications"
import { type ReactNode, useMemo } from "react"
import { UIRouterProvider, type UIRouterAdapter } from "../router/context"
import { type FontScale, FontScaleProvider } from "../theme/font-scale"
import { type IconComponent, IconsProvider } from "../theme/icons"
import { themes, uiCssVariablesResolver } from "../theme/theme"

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
  /** 路由适配器（Inertia 场景请直接使用 InertiaUIProvider）。 */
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
  router,
  modalLabels = { confirm: "确认", cancel: "取消" },
  children,
}: UIProviderProps): ReactNode {
  const colorSchemeManager = useMemo(
    () => localStorageColorSchemeManager({ key: colorSchemeKey }),
    [colorSchemeKey],
  )

  const content = (
    <FontScaleProvider storageKey={fontScaleKey} defaultFontScale={defaultFontScale}>
      <IconsProvider icons={icons}>
        <Notifications position="top-right" />
        <ModalsProvider labels={modalLabels}>{children}</ModalsProvider>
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
