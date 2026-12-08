// 列表行操作组（RowActions）：编辑图标加“更多”操作菜单，危险操作置于分隔线后以红色显示。

import { ActionIcon, Group, Menu, Tooltip } from "@mantine/core"
import { IconDots, IconPencil } from "@tabler/icons-react"
import type { ReactNode } from "react"

export interface RowMenuAction {
  key?: string
  label: ReactNode
  icon?: ReactNode
  danger?: boolean
  disabled?: boolean
  loading?: boolean
  onClick: () => void
}

export interface RowActionsProps {
  onEdit?: () => void
  editLabel?: string
  moreLabel?: string
  actions?: readonly RowMenuAction[]
  menuWidth?: number
  loading?: boolean
  children?: ReactNode
}

export function RowActions({
  onEdit,
  editLabel = "编辑",
  moreLabel = "更多操作",
  actions = [],
  menuWidth = 180,
  loading,
  children,
}: RowActionsProps): ReactNode {
  const normal = actions.filter((a) => !a.danger)
  const danger = actions.filter((a) => a.danger)
  const menuLoading = Boolean(loading || actions.some((a) => a.loading))

  return (
    <Group gap={2} justify="flex-end" wrap="nowrap" onClick={(e) => e.stopPropagation()}>
      {children}
      {onEdit && (
        <Tooltip label={editLabel} openDelay={300}>
          <ActionIcon aria-label={editLabel} onClick={onEdit}>
            <IconPencil size={16} stroke={1.6} />
          </ActionIcon>
        </Tooltip>
      )}
      {actions.length > 0 && (
        <Menu position="bottom-end" width={menuWidth} withinPortal>
          <Menu.Target>
            <ActionIcon aria-label={moreLabel} loading={menuLoading}>
              <IconDots size={16} stroke={1.6} />
            </ActionIcon>
          </Menu.Target>
          <Menu.Dropdown>
            {normal.map((a, i) => (
              <Menu.Item
                key={a.key ?? (typeof a.label === "string" ? a.label : i)}
                leftSection={a.icon}
                disabled={a.disabled}
                onClick={a.onClick}
              >
                {a.label}
              </Menu.Item>
            ))}
            {normal.length > 0 && danger.length > 0 && <Menu.Divider />}
            {danger.map((a, i) => (
              <Menu.Item
                key={a.key ?? (typeof a.label === "string" ? a.label : i)}
                leftSection={a.icon}
                color="red"
                disabled={a.disabled}
                onClick={a.onClick}
              >
                {a.label}
              </Menu.Item>
            ))}
          </Menu.Dropdown>
        </Menu>
      )}
    </Group>
  )
}
