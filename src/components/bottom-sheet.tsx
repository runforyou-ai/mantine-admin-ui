// 移动端底部抽屉（BottomSheet）：统一顶圆角、拖拽指示条、标题栏、滚动正文、可选底部操作区与安全区间距。

import { ActionIcon, Box, Drawer, Group, ScrollArea, Text } from "@mantine/core"
import { IconX } from "@tabler/icons-react"
import type { ReactNode } from "react"

/** BottomSheet 的选项。 */
export interface BottomSheetProps {
  opened: boolean
  onClose: () => void
  /** 抽屉标题；传入时展示粘性顶栏与关闭按钮。 */
  title?: ReactNode
  /** 标题左侧的附加内容。 */
  headerLeft?: ReactNode
  /** 标题右侧、关闭按钮之前的附加操作。 */
  headerRight?: ReactNode
  /** 吸底操作栏（自动避开底部安全区）。 */
  footer?: ReactNode
  /** 内容区最大高度。 */
  maxHeight?: string | number
  /** 点击遮罩是否关闭，默认 true。 */
  closeOnClickOutside?: boolean
  zIndex?: number
  className?: string
  children: ReactNode
}

/** 底部抽屉：用于移动端用户菜单、筛选面板与动作表单。 */
export function BottomSheet({
  opened,
  onClose,
  title,
  headerLeft,
  headerRight,
  footer,
  maxHeight = "calc(var(--tn-vh, 100dvh) - var(--tn-safe-top) - 110px)",
  closeOnClickOutside = true,
  zIndex = 200,
  className,
  children,
}: BottomSheetProps): ReactNode {
  const showHeader = Boolean(title || headerLeft || headerRight)

  return (
    <Drawer
      opened={opened}
      onClose={onClose}
      position="bottom"
      size="auto"
      padding={0}
      withCloseButton={false}
      closeOnClickOutside={closeOnClickOutside}
      zIndex={zIndex}
      className={className ? `tn-sheet ${className}` : "tn-sheet"}
    >
      <div className="tn-sheet-surface">
        <div className="tn-sheet-handle" aria-hidden />
        {showHeader && (
          <Group className="tn-sheet-header" gap="xs" wrap="nowrap">
            {headerLeft}
            <Box style={{ flex: 1, minWidth: 0 }}>
              {typeof title === "string" ? (
                <Text fw={600} size="sm" truncate>
                  {title}
                </Text>
              ) : (
                title
              )}
            </Box>
            {headerRight}
            <ActionIcon variant="subtle" color="gray" size="lg" aria-label="关闭" onClick={onClose}>
              <IconX size={18} stroke={1.6} />
            </ActionIcon>
          </Group>
        )}
        <ScrollArea.Autosize mah={maxHeight} className="tn-sheet-body">
          {children}
        </ScrollArea.Autosize>
        {footer && <div className="tn-sheet-footer">{footer}</div>}
      </div>
    </Drawer>
  )
}
