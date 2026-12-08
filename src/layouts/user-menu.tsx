// 用户菜单：头像触发的账号面板（桌面端 Popover，移动端 BottomSheet），内置用户信息、快捷菜单项、亮/暗/跟随系统配色、字号与退出登录。

import {
  Avatar,
  Box,
  Center,
  Group,
  Indicator,
  type MantineColor,
  type MantineColorScheme,
  Popover,
  type PopoverProps,
  SegmentedControl,
  Text,
  UnstyledButton,
  useMantineColorScheme,
  VisuallyHidden,
} from "@mantine/core"
import {
  IconChevronRight,
  IconDeviceDesktop,
  IconLogout,
  IconMoon,
  IconPalette,
  IconSun,
  IconTextSize,
} from "@tabler/icons-react"
import { type ReactNode, useState } from "react"
import { BottomSheet } from "../components/bottom-sheet"
import { useUIRouter } from "../router/context"
import { type FontScale, useFontScale } from "../theme/font-scale"
import { useViewportMatch } from "../theme/viewport"

const MOBILE_QUERY = "(max-width: 47.99em)"

export interface AccountActionItem {
  id?: string
  label: ReactNode
  description?: ReactNode
  icon?: ReactNode
  badge?: ReactNode
  danger?: boolean
  disabled?: boolean
  /** 应用内路由跳转地址。 */
  to?: string
  /** 外部链接地址（新标签页打开）。 */
  href?: string
  onClick?: () => void
}

export interface UserMenuProps {
  name?: string
  email?: string
  avatar?: string
  /** 退出登录回调。 */
  onLogout?: () => void | Promise<unknown>
  items?: AccountActionItem[]
  /** 是否显示配色切换（亮色 / 暗色 / 跟随系统），默认 true。 */
  colorScheme?: boolean
  /** 是否在启用 fontScaleKey 时显示字号切换，默认 true。 */
  fontScale?: boolean
  position?: PopoverProps["position"]
  statusColor?: MantineColor
  logoutLabel?: string
}

const schemes = [
  { value: "light", label: "亮色", icon: IconSun },
  { value: "dark", label: "暗色", icon: IconMoon },
  { value: "auto", label: "跟随系统", icon: IconDeviceDesktop },
] as const

const fontScaleOptions = [
  { value: "default", label: "标准" },
  { value: "large", label: "较大" },
  { value: "xlarge", label: "大" },
] as const

/** 顶栏右侧用户账号下拉面板（移动端自动切换为底部抽屉）。 */
export function UserMenu({
  name,
  email,
  avatar,
  onLogout,
  items = [],
  colorScheme = true,
  fontScale = true,
  position = "bottom-end",
  statusColor,
  logoutLabel = "退出登录",
}: UserMenuProps): ReactNode {
  const router = useUIRouter()
  const [opened, setOpened] = useState(false)
  const isMobile = useViewportMatch(MOBILE_QUERY)
  const { enabled: fontScaleEnabled } = useFontScale()
  const showFontScale = fontScale && fontScaleEnabled

  const close = () => setOpened(false)

  const handleLogout = async () => {
    close()
    await onLogout?.()
  }

  const avatarTrigger = (
    <UnstyledButton
      type="button"
      className="tn-avatar"
      aria-label="用户菜单"
      onClick={() => setOpened((prev) => !prev)}
    >
      <Indicator
        inline
        color={statusColor}
        size={9}
        offset={3}
        position="bottom-end"
        withBorder
        disabled={!statusColor}
      >
        <Avatar src={avatar} size={32} radius="xl" color="brand">
          {name?.slice(0, 1)}
        </Avatar>
      </Indicator>
    </UnstyledButton>
  )

  const panelBody = (
    <>
      {!isMobile && (name || email) && (
        <Group gap="sm" wrap="nowrap" className="tn-menu-section tn-menu-user">
          <Indicator
            inline
            color={statusColor}
            size={9}
            offset={3}
            position="bottom-end"
            withBorder
            disabled={!statusColor}
          >
            <Avatar src={avatar} size={32} radius="xl" color="brand">
              {name?.slice(0, 1)}
            </Avatar>
          </Indicator>
          <Box style={{ minWidth: 0, flex: 1 }}>
            {name && (
              <Text size="sm" fw={600} truncate>
                {name}
              </Text>
            )}
            {email && (
              <Text size="xs" c="dimmed" truncate>
                {email}
              </Text>
            )}
          </Box>
        </Group>
      )}

      {items.length > 0 && (
        <div className="tn-menu-section">
          {items.map((item, idx) => (
            <UnstyledButton
              key={item.id ?? idx}
              type="button"
              className="tn-account-item"
              data-danger={item.danger || undefined}
              disabled={item.disabled}
              onClick={() => {
                if (item.disabled) return
                close()
                if (item.to) {
                  router.navigate(item.to)
                } else if (item.href) {
                  window.open(item.href, "_blank", "noopener,noreferrer")
                } else {
                  item.onClick?.()
                }
              }}
            >
              {item.icon && <span className="tn-account-item-icon">{item.icon}</span>}
              <Box className="tn-account-item-body">
                <Text size="sm" lh={1.3} truncate>
                  {item.label}
                </Text>
                {item.description && (
                  <Text size="xs" c="dimmed" lh={1.3} truncate>
                    {item.description}
                  </Text>
                )}
              </Box>
              {item.badge && <span className="tn-account-item-right">{item.badge}</span>}
              {isMobile && !item.danger && (
                <IconChevronRight size={16} stroke={1.5} style={{ color: "var(--tn-muted)", flexShrink: 0 }} />
              )}
            </UnstyledButton>
          ))}
        </div>
      )}

      {colorScheme && <ColorSchemePicker />}
      {showFontScale && <FontScalePicker />}

      {onLogout && (
        <div className="tn-menu-section">
          <UnstyledButton
            type="button"
            className="tn-account-item"
            data-danger
            onClick={() => void handleLogout()}
          >
            <span className="tn-account-item-icon">
              <IconLogout size={18} stroke={1.5} />
            </span>
            <Box className="tn-account-item-body">
              <Text size="sm" lh={1.3}>
                {logoutLabel}
              </Text>
            </Box>
          </UnstyledButton>
        </div>
      )}
    </>
  )

  if (isMobile) {
    return (
      <>
        {avatarTrigger}
        <BottomSheet
          opened={opened}
          onClose={close}
          title={
            <Group gap="xs" wrap="nowrap">
              <Avatar src={avatar} size={24} radius="xl" color="brand">
                {name?.slice(0, 1)}
              </Avatar>
              <Box style={{ minWidth: 0 }}>
                <Text size="sm" fw={600} truncate>
                  {name || "用户菜单"}
                </Text>
              </Box>
            </Group>
          }
        >
          <Box pb="xs">{panelBody}</Box>
        </BottomSheet>
      </>
    )
  }

  return (
    <Popover opened={opened} onChange={setOpened} width={264} position={position} shadow="md" radius="md" withinPortal>
      <Popover.Target>{avatarTrigger}</Popover.Target>
      <Popover.Dropdown p={0} className="tn-account-popover">
        {panelBody}
      </Popover.Dropdown>
    </Popover>
  )
}

function ColorSchemePicker(): ReactNode {
  const { colorScheme, setColorScheme } = useMantineColorScheme()
  return (
    <Group className="tn-schemes" justify="space-between" gap="sm" wrap="nowrap">
      <Group gap="xs" wrap="nowrap">
        <IconPalette size={18} stroke={1.5} />
        <Text size="sm">主题</Text>
      </Group>
      <SegmentedControl
        size="xs"
        radius="xl"
        aria-label="配色"
        value={colorScheme}
        onChange={(v) => setColorScheme(v as MantineColorScheme)}
        data={schemes.map(({ value, label, icon: SchemeIcon }) => ({
          value,
          label: (
            <Center>
              <SchemeIcon size={14} stroke={1.8} />
              <VisuallyHidden>{label}</VisuallyHidden>
            </Center>
          ),
        }))}
      />
    </Group>
  )
}

function FontScalePicker(): ReactNode {
  const { fontScale, setFontScale } = useFontScale()
  return (
    <Group className="tn-schemes" justify="space-between" gap="sm" wrap="nowrap">
      <Group gap="xs" wrap="nowrap">
        <IconTextSize size={18} stroke={1.5} />
        <Text size="sm">字号</Text>
      </Group>
      <SegmentedControl
        size="xs"
        radius="xl"
        aria-label="字号"
        value={fontScale}
        onChange={(v) => setFontScale(v as FontScale)}
        data={fontScaleOptions.map(({ value, label }) => ({ value, label }))}
      />
    </Group>
  )
}
