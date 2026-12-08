// 登录与认证页外框：提供居中卡片（CenteredAuthLayout）和左右分栏（SplitAuthLayout）两种布局。

import { Group, Stack, Text, Title } from "@mantine/core"
import { type ReactNode, useEffect } from "react"

export interface CenteredAuthLayoutProps {
  logo?: ReactNode
  brand?: ReactNode
  title: ReactNode
  description?: ReactNode
  footer?: ReactNode
  children: ReactNode
}

/** 居中卡片式认证布局，顶部带品牌色柔光晕与卡片阴影。 */
export function CenteredAuthLayout({
  logo,
  brand,
  title,
  description,
  footer,
  children,
}: CenteredAuthLayoutProps): ReactNode {
  useEffect(() => {
    if (typeof document === "undefined") return
    const titleStr = typeof title === "string" ? title : ""
    const brandStr = typeof brand === "string" ? brand : ""
    const next = titleStr && brandStr ? `${titleStr} - ${brandStr}` : titleStr || brandStr
    if (next) document.title = next
  }, [title, brand])

  return (
    <div className="tn-auth">
      <Stack gap="lg" w="100%" maw={400} align="stretch">
        {(logo || brand) && (
          <Group justify="center" gap="xs">
            {logo}
            {brand}
          </Group>
        )}
        <div className="tn-auth-card">
          <Stack gap={4} mb="xl">
            <Title order={3}>{title}</Title>
            {description && (
              <Text c="dimmed" size="sm">
                {description}
              </Text>
            )}
          </Stack>
          {children}
        </div>
        {footer && (
          <Text ta="center" size="sm" c="dimmed">
            {footer}
          </Text>
        )}
      </Stack>
    </div>
  )
}

export interface SplitAuthLayoutProps {
  logo?: ReactNode
  brand?: ReactNode
  aside?: ReactNode
  asideFooter?: ReactNode
  title: ReactNode
  description?: ReactNode
  footer?: ReactNode
  children: ReactNode
}

/** 左右分栏式认证布局：左侧品牌展示区，右侧登录表单。 */
export function SplitAuthLayout({
  logo,
  brand,
  aside,
  asideFooter,
  title,
  description,
  footer,
  children,
}: SplitAuthLayoutProps): ReactNode {
  return (
    <div className="tn-auth-split">
      <aside className="tn-auth-split-aside">
        {(logo || brand) && (
          <Group gap="xs" className="tn-auth-split-brand">
            {logo}
            {brand}
          </Group>
        )}
        <div className="tn-auth-split-aside-body">{aside}</div>
        {asideFooter && (
          <Text size="xs" className="tn-auth-split-aside-footer">
            {asideFooter}
          </Text>
        )}
      </aside>
      <main className="tn-auth-split-main">
        <Stack gap="xl" w="100%" maw={380}>
          {(logo || brand) && (
            <Group hiddenFrom="md" gap="xs">
              {logo}
              {brand}
            </Group>
          )}
          <Stack gap={4}>
            <Title order={2}>{title}</Title>
            {description && (
              <Text c="dimmed" size="sm">
                {description}
              </Text>
            )}
          </Stack>
          {children}
          {footer && (
            <Text size="sm" c="dimmed">
              {footer}
            </Text>
          )}
        </Stack>
      </main>
    </div>
  )
}
