// 图标注册表：通过字符串名称映射 Tabler 图标，应用可在 UIProvider 上增量扩展。

import {
  IconApps,
  IconArticle,
  IconBell,
  IconBook,
  IconBox,
  IconBrain,
  IconBuildingStore,
  IconCalendar,
  IconChartBar,
  IconChartPie,
  IconChecklist,
  IconCircle,
  IconClipboardList,
  IconClock,
  IconCloudUpload,
  IconCode,
  IconCreditCard,
  IconDatabase,
  IconFile,
  IconFileText,
  IconFolder,
  IconHeadset,
  IconHome,
  IconKey,
  IconLayoutDashboard,
  IconListDetails,
  IconLock,
  IconMail,
  IconMessage,
  IconPackage,
  IconPhoto,
  IconPlug,
  IconPlugConnected,
  IconReceipt,
  IconReportAnalytics,
  IconRobot,
  IconSettings,
  IconShieldLock,
  IconShoppingCart,
  IconSparkles,
  IconTags,
  IconTruck,
  IconUser,
  IconUserCog,
  IconUsers,
  IconUsersGroup,
  IconWallet,
  IconWorld,
  type Icon as TablerIcon,
} from "@tabler/icons-react"
import { type ComponentType, createContext, type ReactNode, useContext } from "react"

export type IconComponent = ComponentType<{ size?: number | string; stroke?: number; className?: string }>

export const defaultIcons: Record<string, IconComponent> = {
  home: IconHome,
  dashboard: IconLayoutDashboard,
  apps: IconApps,
  article: IconArticle,
  file: IconFile,
  "file-text": IconFileText,
  folder: IconFolder,
  book: IconBook,
  docs: IconBook,
  user: IconUser,
  "user-cog": IconUserCog,
  users: IconUsers,
  team: IconUsersGroup,
  group: IconUsersGroup,
  setting: IconSettings,
  settings: IconSettings,
  safety: IconShieldLock,
  security: IconShieldLock,
  shield: IconShieldLock,
  lock: IconLock,
  key: IconKey,
  bell: IconBell,
  notification: IconBell,
  mail: IconMail,
  message: IconMessage,
  chart: IconChartBar,
  "bar-chart": IconChartBar,
  "pie-chart": IconChartPie,
  report: IconReportAnalytics,
  order: IconReceipt,
  receipt: IconReceipt,
  cart: IconShoppingCart,
  "shopping-cart": IconShoppingCart,
  shop: IconBuildingStore,
  store: IconBuildingStore,
  product: IconPackage,
  package: IconPackage,
  box: IconBox,
  truck: IconTruck,
  wallet: IconWallet,
  payment: IconCreditCard,
  "credit-card": IconCreditCard,
  tag: IconTags,
  tags: IconTags,
  calendar: IconCalendar,
  clock: IconClock,
  schedule: IconClock,
  task: IconChecklist,
  todo: IconChecklist,
  list: IconListDetails,
  log: IconListDetails,
  form: IconClipboardList,
  picture: IconPhoto,
  image: IconPhoto,
  upload: IconCloudUpload,
  database: IconDatabase,
  api: IconPlug,
  plugin: IconPlug,
  provider: IconPlugConnected,
  model: IconBrain,
  code: IconCode,
  global: IconWorld,
  world: IconWorld,
  robot: IconRobot,
  ai: IconSparkles,
  support: IconHeadset,
}

const IconsContext = createContext<Record<string, IconComponent>>(defaultIcons)

export function IconsProvider({ icons, children }: { icons?: Record<string, IconComponent>; children: ReactNode }) {
  return (
    <IconsContext.Provider value={icons ? { ...defaultIcons, ...icons } : defaultIcons}>
      {children}
    </IconsContext.Provider>
  )
}

export function useIcon(name: string | undefined): IconComponent | undefined {
  const icons = useContext(IconsContext)
  if (!name) return undefined
  return icons[name] ?? (IconCircle as TablerIcon)
}

export function Icon({ name, size = 18, stroke = 1.6 }: { name?: string; size?: number; stroke?: number }): ReactNode {
  const C = useIcon(name)
  return C ? <C size={size} stroke={stroke} /> : null
}
