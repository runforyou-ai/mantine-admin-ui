// 主题：三套样式预设（compact、comfortable、spacious）和 26 种品牌色板，统一后台视觉密度与色彩语义。

import { generateColors } from "@mantine/colors-generator"
import {
  ActionIcon,
  type ActionIconCssVariables,
  Button,
  type CSSVariablesResolver,
  createTheme,
  Input,
  type MantineColorsTuple,
  type MantineThemeOverride,
  mergeThemeOverrides,
} from "@mantine/core"

/** 26 种预设品牌色，名称采用 Mantine 官方小写连字符写法。 */
export const primaryColors = {
  "blue-gray": "#63687c",
  brown: "#5d4037",
  tomato: "#f06418",
  "deep-orange": "#fc8a08",
  "bright-orange": "#ffa903",
  yellow: "#d9d02f",
  "bright-green": "#6bd731",
  green: "#2bdd66",
  "light-blue": "#00b5ff",
  "sky-blue": "#099cff",
  "pale-blue": "#5474b4",
  "bright-blue": "#0063ff",
  "deep-blue": "#1f32c4",
  "pale-indigo": "#4c5897",
  purple: "#4f23c0",
  "pale-purple": "#504c97",
  violet: "#7b2eda",
  "pale-violet": "#6b31b2",
  "dark-pink": "#8931b2",
  "bright-pink": "#c02adf",
  pink: "#f018e8",
  magenta: "#f01879",
  "bright-red": "#f0185c",
  "pale-red": "#c91a52",
  "deep-red": "#c91a25",
  red: "#f21616",
} as const

/** 预设品牌色名称。 */
export type PrimaryColor = keyof typeof primaryColors

const presetColors = Object.fromEntries(
  Object.entries(primaryColors).map(([name, hex]) => [name, generateColors(hex)]),
) as Record<PrimaryColor, MantineColorsTuple>

/** 由预设色名或十六进制颜色生成 Mantine 10 级色板。 */
export function palette(color: PrimaryColor | (string & {})): MantineColorsTuple {
  if (Object.hasOwn(presetColors, color)) return presetColors[color as PrimaryColor]
  try {
    return generateColors(color)
  } catch {
    throw new Error(
      `@runforyou/laravel-go-mantine-admin-ui: invalid color ${JSON.stringify(color)}, expected #rrggbb or one of ${Object.keys(primaryColors).join(", ")}`,
    )
  }
}

/** 空间密度预设：compact（紧凑后台）、comfortable（舒展工作台）、spacious（宽松展示）。 */
export type Preset = "compact" | "comfortable" | "spacious"

/** 挂在 theme.other.adminUi 中的密度排版指标。 */
export interface LayoutMetrics {
  preset: Preset
  contentPadding: "sm" | "md" | "lg" | "xl"
  controlSize: "xs" | "sm" | "md"
  datetimeFormat?: string
}

const cjkPunctuation = "var(--tn-cjk-punctuation,)"

const systemFonts =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", "Liberation Sans", "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Noto Sans CJK SC", "Microsoft YaHei", sans-serif'
const fontFamily = `${cjkPunctuation} ${systemFonts}`
const fontFamilyMonospace =
  'ui-monospace, SFMono-Regular, "JetBrains Mono", Menlo, Consolas, "Liberation Mono", "PingFang SC", "Noto Sans SC", "Noto Sans CJK SC", "Microsoft YaHei", monospace'

const slate: MantineColorsTuple = [
  "#f8f9fb",
  "#f1f3f6",
  "#e5e8ee",
  "#d4d9e1",
  "#aab2bf",
  "#8892a2",
  "#5f6878",
  "#4a5262",
  "#343a46",
  "#1f232b",
]

const dark: MantineColorsTuple = [
  "#d6d9df",
  "#b4b9c3",
  "#8b919e",
  "#5f6572",
  "#383c46",
  "#2c3039",
  "#23262e",
  "#1a1d23",
  "#14161b",
  "#0e0f13",
]

const compactDark: MantineColorsTuple = [
  "#d5d9e0",
  "#b0b7c3",
  "#8a93a3",
  "#5f6878",
  "#3d4452",
  "#2c323d",
  "#232831",
  "#1b1f26",
  "#15181e",
  "#0f1115",
]

function metrics(m: LayoutMetrics): MantineThemeOverride {
  return { other: { adminUi: m } }
}

function scaledFontSize(px: number): string {
  return `calc(${px / 16}rem * var(--tn-font-scale, 1))`
}

function scaledControlHeight(px: number): string {
  return `calc(${px}px + (var(--tn-font-scale, 1) - 1) * 16px)`
}

function actionIconComponent(trackControlHeight: boolean) {
  return ActionIcon.extend({
    defaultProps: { variant: "subtle" },
    vars: (theme, props) => {
      const root: Partial<Record<ActionIconCssVariables["root"], string>> = {}
      if (props.color === undefined && (props.variant === undefined || props.variant === "subtle")) {
        const colors = theme.variantColorResolver({
          color: "gray",
          theme,
          variant: "subtle",
          autoContrast: props.autoContrast,
        })
        root["--ai-bg"] = colors.background
        root["--ai-hover"] = colors.hover
        root["--ai-hover-color"] = colors.hoverColor
        root["--ai-color"] = colors.color
        root["--ai-bd"] = colors.border
      }
      if (trackControlHeight && props.size === "input-sm") {
        root["--ai-size"] = "var(--tn-control-height, 36px)"
      }
      return { root }
    },
  })
}

const lightTextColors: readonly PrimaryColor[] = [
  "green",
  "yellow",
  "deep-orange",
  "bright-orange",
  "bright-green",
  "light-blue",
  "sky-blue",
]

const controlHeights: Record<Preset, string> = {
  compact: scaledControlHeight(34),
  comfortable: scaledControlHeight(36),
  spacious: scaledControlHeight(42),
}

/** 注入当前预设的控件基准高度，并在亮色模式下校准高亮度预设色的文本语义变量。 */
export const uiCssVariablesResolver: CSSVariablesResolver = (theme) => ({
  variables: {
    "--tn-control-height": controlHeights[layoutMetrics(theme).preset],
  },
  light: Object.fromEntries(
    lightTextColors.map((name) => [`--mantine-color-${name}-text`, `var(--mantine-color-${name}-9)`]),
  ),
  dark: {},
})

function base(m: LayoutMetrics): MantineThemeOverride {
  const size = m.controlSize
  return createTheme({
    fontFamily,
    fontFamilyMonospace,
    primaryColor: "brand",
    primaryShade: { light: 6, dark: 5 },
    colors: { ...presetColors, brand: presetColors["blue-gray"], gray: slate, dark },
    cursorType: "pointer",
    activeClassName: "tn-active",
    focusRing: "auto",
    autoContrast: true,
    defaultGradient: { from: "brand.5", to: "brand.7", deg: 135 },
    headings: { fontFamily, fontWeight: "600" },
    components: {
      Button:
        size === "sm"
          ? Button.extend({
              defaultProps: { size },
              vars: (_, props) =>
                props.size === undefined || props.size === "sm"
                  ? {
                      root: {
                        "--button-height": "var(--tn-control-height, 36px)",
                        "--button-padding-x":
                          m.preset === "compact"
                            ? "var(--tn-button-padding-x, 12px)"
                            : "var(--tn-button-padding-x, 14px)",
                        "--button-fz": "var(--mantine-font-size-sm)",
                      },
                    }
                  : { root: {} },
            })
          : { defaultProps: { size } },
      ActionIcon: actionIconComponent(size === "sm"),
      Input:
        size === "sm"
          ? Input.extend({
              vars: (_, props) =>
                props.size === undefined || props.size === "sm"
                  ? {
                      wrapper: {
                        "--input-height": "var(--tn-control-height, 36px)",
                        "--input-fz": "var(--mantine-font-size-sm)",
                      },
                    }
                  : { wrapper: {} },
            })
          : {},
      InputWrapper: { defaultProps: { inputWrapperOrder: ["label", "input", "description", "error"] } },
      TextInput: { defaultProps: { size } },
      PasswordInput: { defaultProps: { size } },
      NumberInput: { defaultProps: { size } },
      Textarea: { defaultProps: { size } },
      Select: { defaultProps: { size } },
      MultiSelect: { defaultProps: { size } },
      TagsInput: { defaultProps: { size } },
      ColorInput: { defaultProps: { size } },
      Autocomplete: { defaultProps: { size } },
      Checkbox: { defaultProps: { size: size === "md" ? "sm" : "xs" } },
      Switch: { defaultProps: { size: size === "md" ? "sm" : "xs" } },
      Radio: { defaultProps: { size: size === "md" ? "sm" : "xs" } },
      SegmentedControl: {
        defaultProps: {
          size,
          radius: "md",
          withItemsBorders: false,
          transitionDuration: 180,
          transitionTimingFunction: "cubic-bezier(0.2, 0.8, 0.2, 1)",
        },
      },
      Card: { defaultProps: { withBorder: true, shadow: "none", padding: m.contentPadding } },
      Paper: { defaultProps: { withBorder: true, shadow: "none" } },
      Menu: { defaultProps: { shadow: "md", position: "bottom-end", offset: 6, transitionProps: { duration: 120 } } },
      Popover: {
        defaultProps: {
          shadow: "md",
          offset: 8,
          floatingStrategy: "fixed",
          middlewares: { flip: true, shift: { padding: 8 } },
          transitionProps: { duration: 120 },
        },
      },
      Combobox: { defaultProps: { position: "bottom-start" } },
      Tooltip: {
        defaultProps: { openDelay: 300, withArrow: false, color: "dark", fz: "xs", floatingStrategy: "fixed" },
      },
      Indicator: { defaultProps: { zIndex: 1 } },
      Badge: { defaultProps: { variant: "light", radius: "sm", tt: "none", fw: 500 } },
      Modal: {
        defaultProps: {
          centered: true,
          zIndex: 250,
          overlayProps: { backgroundOpacity: 0.4, blur: 2 },
          removeScrollProps: { noIsolation: true, allowPinchZoom: true },
        },
        styles: { title: { fontWeight: 600 } },
      },
      Drawer: {
        defaultProps: {
          overlayProps: { backgroundOpacity: 0.4, blur: 2 },
          removeScrollProps: { noIsolation: true, allowPinchZoom: true },
        },
        styles: { title: { fontWeight: 600 } },
      },
      Notification: { defaultProps: { withBorder: true } },
    },
    ...metrics(m),
  })
}

const uiFontSizes = {
  xs: scaledFontSize(12),
  sm: scaledFontSize(14),
  md: scaledFontSize(15),
  lg: scaledFontSize(18),
  xl: scaledFontSize(20),
}
const uiLineHeights = { xs: "1.4", sm: "1.45", md: "1.55", lg: "1.6", xl: "1.65" }
const uiHeadings = {
  sizes: {
    h1: { fontSize: scaledFontSize(26), lineHeight: "1.3" },
    h2: { fontSize: scaledFontSize(20), lineHeight: "1.35" },
    h3: { fontSize: scaledFontSize(17), lineHeight: "1.4" },
    h4: { fontSize: scaledFontSize(15), lineHeight: "1.45" },
  },
}

const compact: MantineThemeOverride = mergeThemeOverrides(
  base({ preset: "compact", contentPadding: "md", controlSize: "sm" }),
  createTheme({
    colors: { dark: compactDark },
    defaultRadius: "sm",
    radius: { xs: "2px", sm: "4px", md: "8px", lg: "12px", xl: "16px" },
    fontSizes: uiFontSizes,
    lineHeights: uiLineHeights,
    spacing: { xs: "8px", sm: "10px", md: "14px", lg: "18px", xl: "24px" },
    headings: uiHeadings,
  }),
)

const comfortable: MantineThemeOverride = mergeThemeOverrides(
  base({ preset: "comfortable", contentPadding: "lg", controlSize: "sm" }),
  createTheme({
    defaultRadius: "md",
    radius: { xs: "4px", sm: "6px", md: "8px", lg: "12px", xl: "16px" },
    fontSizes: uiFontSizes,
    lineHeights: uiLineHeights,
    headings: uiHeadings,
  }),
)

const spaciousFontFamily = `${cjkPunctuation} "Inter Variable", Inter, ${systemFonts}`

const spacious: MantineThemeOverride = mergeThemeOverrides(
  base({ preset: "spacious", contentPadding: "xl", controlSize: "md" }),
  createTheme({
    fontFamily: spaciousFontFamily,
    defaultRadius: "md",
    radius: { xs: "4px", sm: "6px", md: "10px", lg: "14px", xl: "20px" },
    fontSizes: {
      xs: scaledFontSize(13),
      sm: scaledFontSize(14),
      md: scaledFontSize(16),
      lg: scaledFontSize(18),
      xl: scaledFontSize(20),
    },
    lineHeights: { xs: "1.5", sm: "1.6", md: "1.7", lg: "1.7", xl: "1.65" },
    headings: {
      fontFamily: spaciousFontFamily,
      fontWeight: "700",
      sizes: {
        h1: { fontSize: "clamp(32px, 5vw, 52px)", lineHeight: "1.1" },
        h2: { fontSize: "clamp(24px, 3.2vw, 34px)", lineHeight: "1.2" },
        h3: { fontSize: scaledFontSize(20), lineHeight: "1.35" },
        h4: { fontSize: scaledFontSize(17), lineHeight: "1.4" },
      },
    },
  }),
)

/** 三套内置样式预设：compact、comfortable、spacious。 */
export const themes: Record<Preset, MantineThemeOverride> = { compact, comfortable, spacious }

/** createUiTheme 选项。 */
export interface UiThemeOptions {
  preset?: Preset
  primary?: PrimaryColor | (string & {})
  radius?: number
  fontFamily?: string
  datetimeFormat?: string
  override?: MantineThemeOverride
}

/** 根据预设与品牌色生成 Mantine 主题覆盖对象。 */
export function createUiTheme(options: UiThemeOptions = {}): MantineThemeOverride {
  const parts: MantineThemeOverride[] = [themes[options.preset ?? "comfortable"]]
  if (options.datetimeFormat) {
    const m = layoutMetrics(parts[0] as { other?: Record<string, unknown> })
    parts.push({
      other: {
        adminUi: {
          ...m,
          datetimeFormat: options.datetimeFormat,
        },
      },
    })
  }
  if (options.primary) parts.push({ colors: { brand: palette(options.primary) } })
  if (options.radius !== undefined) {
    const r = options.radius
    parts.push({
      radius: {
        xs: `${Math.round(r * 0.5)}px`,
        sm: `${Math.round(r * 0.75)}px`,
        md: `${r}px`,
        lg: `${Math.round(r * 1.5)}px`,
        xl: `${r * 2}px`,
      },
    })
  }
  if (options.fontFamily) {
    const family = `${cjkPunctuation} ${options.fontFamily}`
    parts.push({ fontFamily: family, headings: { fontFamily: family } })
  }
  if (options.override) parts.push(options.override)
  return mergeThemeOverrides(...parts)
}

/** 读取主题中的排版密度指标，未设置时返回 comfortable 默认值。 */
export function layoutMetrics(theme: { other?: Record<string, unknown> }): LayoutMetrics {
  return (theme.other?.adminUi as LayoutMetrics | undefined) ?? (comfortable.other?.adminUi as LayoutMetrics)
}
