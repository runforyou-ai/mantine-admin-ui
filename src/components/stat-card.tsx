// 指标卡片（StatCard）、环比徽章（StatDeltaBadge）与等分指标带（MetricStrip）。

import { ActionIcon, Badge, Box, Group, Paper, Skeleton, Stack, Text, Tooltip } from "@mantine/core"
import { IconArrowDownRight, IconArrowUpRight, IconInfoCircle, IconMinus } from "@tabler/icons-react"
import type { CSSProperties, ReactNode } from "react"

export interface StatDelta {
  value: number | null | undefined
  label?: string
  /** 为 true 时表示越低越好（如失败数、耗时）。 */
  invert?: boolean
}

export interface StatDeltaBadgeProps {
  delta?: StatDelta
  size?: "xs" | "sm"
}

export function StatDeltaBadge({ delta, size = "sm" }: StatDeltaBadgeProps): ReactNode {
  if (!delta || delta.value === null || delta.value === undefined || !Number.isFinite(delta.value)) return null
  const v = delta.value
  const label = delta.label ?? (v > 0 ? `+${v}` : String(v))
  if (v === 0) {
    return (
      <Badge
        size={size}
        variant="light"
        color="gray"
        leftSection={<IconMinus size={12} stroke={2} />}
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        {label}
      </Badge>
    )
  }
  const positive = v > 0
  const good = delta.invert ? !positive : positive
  const color = good ? "green" : "deep-orange"
  const arrow = positive ? <IconArrowUpRight size={12} stroke={2} /> : <IconArrowDownRight size={12} stroke={2} />
  return (
    <Badge size={size} variant="light" color={color} leftSection={arrow} style={{ fontVariantNumeric: "tabular-nums" }}>
      {label}
    </Badge>
  )
}

export interface StatCardProps {
  label: ReactNode
  description?: ReactNode
  value: ReactNode
  secondary?: ReactNode
  delta?: StatDelta
  icon?: ReactNode
  loading?: boolean
}

export function StatCard({ label, description, value, secondary, delta, icon, loading }: StatCardProps): ReactNode {
  return (
    <Paper withBorder p="md" className="tn-stat-card">
      <Stack gap={6}>
        <Group justify="space-between" align="center" gap="xs" wrap="nowrap">
          <Group gap={4} wrap="nowrap" style={{ minWidth: 0 }}>
            <Text size="xs" fw={500} c="dimmed" truncate>
              {label}
            </Text>
            {description && (
              <Tooltip label={description} multiline maw={260}>
                <ActionIcon
                  variant="transparent"
                  color="gray"
                  size="xs"
                  aria-label={typeof label === "string" ? label : undefined}
                >
                  <IconInfoCircle size={14} stroke={1.6} />
                </ActionIcon>
              </Tooltip>
            )}
          </Group>
          {icon && <Box className="tn-stat-card-icon">{icon}</Box>}
        </Group>

        {loading ? (
          <Stack gap={6} pt={2}>
            <Skeleton height={28} width="55%" radius="sm" />
            <Skeleton height={14} width="75%" radius="sm" />
          </Stack>
        ) : (
          <>
            <Group align="baseline" gap="xs" wrap="wrap">
              <Text className="tn-stat-card-value">{value}</Text>
              <StatDeltaBadge delta={delta} />
            </Group>
            {secondary && (
              <Text size="xs" c="dimmed" className="tn-stat-card-secondary">
                {secondary}
              </Text>
            )}
          </>
        )}
      </Stack>
    </Paper>
  )
}

export interface MetricItem {
  key: string
  label: ReactNode
  description?: ReactNode
  value: ReactNode
  delta?: StatDelta
  secondary?: ReactNode
  active?: boolean
  onClick?: () => void
}

export interface MetricStripProps {
  items: readonly MetricItem[]
  loading?: boolean
}

export function MetricStrip({ items, loading }: MetricStripProps): ReactNode {
  const vars = { "--tn-metric-cols": String(items.length || 1) } as CSSProperties
  return (
    <div className="tn-metric-strip" style={vars}>
      {items.map((item) => {
        const content = (
          <>
            <Group gap={4} wrap="nowrap" style={{ minWidth: 0 }}>
              <Text size="xs" fw={500} c="dimmed" truncate>
                {item.label}
              </Text>
              {item.description && (
                <Tooltip label={item.description} multiline maw={260}>
                  <ActionIcon
                    component="span"
                    tabIndex={0}
                    variant="transparent"
                    color="gray"
                    size="xs"
                    aria-label={typeof item.label === "string" ? item.label : undefined}
                    onClick={(e) => e.stopPropagation()}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") e.stopPropagation()
                    }}
                  >
                    <IconInfoCircle size={14} stroke={1.6} />
                  </ActionIcon>
                </Tooltip>
              )}
            </Group>

            {loading ? (
              <Stack gap={6} pt={2}>
                <Skeleton height={26} width="54%" radius="sm" />
                <Skeleton height={13} width="72%" radius="sm" />
              </Stack>
            ) : (
              <>
                <Group align="baseline" gap="xs" wrap="wrap">
                  <Text className="tn-metric-value">{item.value}</Text>
                  <StatDeltaBadge delta={item.delta} size="xs" />
                </Group>
                {item.secondary && (
                  <Text size="xs" c="dimmed" className="tn-metric-secondary" truncate>
                    {item.secondary}
                  </Text>
                )}
              </>
            )}
          </>
        )

        if (item.onClick) {
          return (
            <button
              key={item.key}
              type="button"
              className="tn-metric-cell"
              data-interactive=""
              data-active={item.active || undefined}
              aria-pressed={Boolean(item.active)}
              onClick={item.onClick}
            >
              {content}
            </button>
          )
        }

        return (
          <div key={item.key} className="tn-metric-cell">
            {content}
          </div>
        )
      })}
    </div>
  )
}
