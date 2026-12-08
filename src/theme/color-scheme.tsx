// 配色切换：顶栏或工具栏的亮/暗模式切换按钮。

import { ActionIcon, Tooltip, useComputedColorScheme, useMantineColorScheme } from "@mantine/core"
import { IconMoon, IconSun } from "@tabler/icons-react"
import type { ReactNode } from "react"

export interface ColorSchemeToggleProps {
  lightLabel?: string
  darkLabel?: string
}

/** 亮/暗配色切换按钮。 */
export function ColorSchemeToggle({
  lightLabel = "切换为浅色",
  darkLabel = "切换为深色",
}: ColorSchemeToggleProps = {}): ReactNode {
  const { setColorScheme } = useMantineColorScheme()
  const computed = useComputedColorScheme("light", { getInitialValueInEffect: true })
  const dark = computed === "dark"
  const label = dark ? lightLabel : darkLabel
  return (
    <Tooltip label={label}>
      <ActionIcon aria-label={label} onClick={() => setColorScheme(dark ? "light" : "dark")} size={32}>
        {dark ? <IconSun size={16} stroke={1.5} /> : <IconMoon size={16} stroke={1.5} />}
      </ActionIcon>
    </Tooltip>
  )
}
