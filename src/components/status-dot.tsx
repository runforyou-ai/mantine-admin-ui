// 状态点（StatusDot）：带浅色光圈的状态圆点与可选文字。

import { Box, Group, type MantineColor, Text } from "@mantine/core"
import type { ReactNode } from "react"

export interface StatusDotProps {
  color: MantineColor
  label?: string
  children?: ReactNode
}

export function StatusDot({ color, label, children }: StatusDotProps): ReactNode {
  const dot = (
    <Box
      component="span"
      role={!children && label ? "img" : undefined}
      aria-label={!children ? label : undefined}
      aria-hidden={!children && label ? undefined : true}
      className="tn-status-dot-mark"
      style={{
        background: `var(--mantine-color-${color}-filled)`,
        boxShadow: `0 0 0 3px var(--mantine-color-${color}-light)`,
      }}
    />
  )
  if (!children) return dot
  return (
    <Group gap={6} wrap="nowrap" className="tn-status-dot" style={{ flexShrink: 0 }}>
      {dot}
      <Text span size="sm" fw={500} c={`var(--mantine-color-${color}-text)`}>
        {children}
      </Text>
    </Group>
  )
}
