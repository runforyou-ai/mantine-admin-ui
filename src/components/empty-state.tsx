// 统一空状态（EmptyState）：图标、标题、说明与可选主操作。

import { Center, Stack, Text, ThemeIcon } from "@mantine/core"
import type { ReactNode } from "react"

export interface EmptyStateProps {
  icon?: ReactNode
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  fill?: boolean
}

export function EmptyState({ icon, title, description, action, fill }: EmptyStateProps): ReactNode {
  const body = (
    <Stack gap="sm" align="center" px="md" py={fill ? undefined : "xl"} maw={420} mx="auto">
      {icon && (
        <ThemeIcon size={48} radius="xl" variant="light" color="gray">
          {icon}
        </ThemeIcon>
      )}
      <Stack gap={4} align="center">
        <Text size="sm" fw={icon ? 500 : undefined} c={icon ? undefined : "dimmed"} ta="center">
          {title}
        </Text>
        {description && (
          <Text size="xs" c="dimmed" ta="center">
            {description}
          </Text>
        )}
      </Stack>
      {action}
    </Stack>
  )
  if (!fill) return body
  return <Center style={{ flex: 1, background: "var(--tn-canvas)" }}>{body}</Center>
}
