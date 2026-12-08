// 描述列表（DescriptionList）：卡片内左键右值排布，行间淡分隔线，移动端自动纵向堆叠。

import { Box, Card, Group, Text } from "@mantine/core"
import type { ReactNode } from "react"

export interface DescriptionItem {
  label: ReactNode
  value: ReactNode
  key?: string
  mono?: boolean
}

export interface DescriptionListProps {
  items: readonly DescriptionItem[]
  title?: ReactNode
  description?: ReactNode
  extra?: ReactNode
  monoLabels?: boolean
  withBorder?: boolean
}

const isEmpty = (v: ReactNode) => v === undefined || v === null || v === ""

export function DescriptionList({
  items,
  title,
  description,
  extra,
  monoLabels,
  withBorder = true,
}: DescriptionListProps): ReactNode {
  const content = (
    <>
      {(title || extra) && (
        <Group justify="space-between" align="flex-start" gap="sm" wrap="nowrap" className="tn-dl-header">
          <Box style={{ minWidth: 0 }}>
            {title && <Text fw={600}>{title}</Text>}
            {description && (
              <Text size="xs" c="dimmed">
                {description}
              </Text>
            )}
          </Box>
          {extra}
        </Group>
      )}
      <Box component="dl" className="tn-dl">
        {items.map((item, idx) => (
          <div key={item.key ?? (typeof item.label === "string" ? item.label : idx)} className="tn-dl-row">
            <dt data-mono={monoLabels || undefined}>{item.label}</dt>
            <dd data-mono={item.mono || undefined}>{isEmpty(item.value) ? "—" : item.value}</dd>
          </div>
        ))}
      </Box>
    </>
  )
  if (!withBorder) return <Box className="tn-dl-plain">{content}</Box>
  return (
    <Card padding={0} radius="md" className="tn-dl-card">
      {content}
    </Card>
  )
}
