// 表单分组卡片（FormSection）：统一带边框卡片容器，顶部展示标题、可选说明与右侧操作。

import { Box, Group, Paper, Stack, Text, Title } from "@mantine/core"
import type { ReactNode } from "react"

export interface FormSectionProps {
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  children: ReactNode
}

export function FormSection({ title, description, actions, children }: FormSectionProps): ReactNode {
  return (
    <Paper withBorder p="md">
      <Stack gap="sm">
        <Group justify="space-between" align="flex-start" gap="sm" wrap="wrap">
          <Box style={{ flex: 1, minWidth: 200 }}>
            <Title order={5}>{title}</Title>
            {description && (
              <Text size="xs" c="dimmed" mt={2}>
                {description}
              </Text>
            )}
          </Box>
          {actions}
        </Group>
        {children}
      </Stack>
    </Paper>
  )
}
