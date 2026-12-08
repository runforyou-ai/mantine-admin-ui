// 页面标题区（Page）：统一渲染面包屑、返回按钮、标题、说明、右侧主操作区及可选页内标签（支持 ?tab= URL 同步与首次访问懒渲染）。

import { ActionIcon, Anchor, Badge, Breadcrumbs, Group, Stack, Tabs, Text, Title } from "@mantine/core"
import { IconArrowLeft } from "@tabler/icons-react"
import { type ReactNode, useEffect, useState } from "react"
import { UILink } from "../router/context"

export interface CrumbItem {
  label: string
  href?: string
}

export interface PageTab {
  value: string
  label: ReactNode
  count?: number
  alert?: boolean
  description?: ReactNode
  actions?: ReactNode
  content: ReactNode
}

export interface PageProps {
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  crumbs?: readonly CrumbItem[]
  /** 标题左侧返回按钮回调。 */
  back?: () => void
  /** 内容最大宽度：narrow（720px）、default（铺满）或具体像素。 */
  width?: "narrow" | "default" | number
  tabs?: readonly PageTab[]
  defaultTab?: string
  activeTab?: string
  /** 是否把当前激活标签同步到 URL ?tab= 查询参数，默认 true。 */
  syncTabToUrl?: boolean
  onTabChange?: (value: string) => void
  children?: ReactNode
}

function readUrlTab(tabs?: readonly PageTab[]): string | undefined {
  if (typeof window === "undefined" || !tabs?.length) return undefined
  const param = new URLSearchParams(window.location.search).get("tab")
  if (param && tabs.some((t) => t.value === param)) return param
  return undefined
}

/** 管理台标准页面容器：面包屑、标题、说明、右侧操作区与内容流。 */
export function Page({
  title,
  description,
  actions,
  crumbs,
  back,
  width,
  tabs,
  defaultTab,
  activeTab,
  syncTabToUrl = true,
  onTabChange,
  children,
}: PageProps): ReactNode {
  const [internalTab, setInternalTab] = useState(
    () => (syncTabToUrl ? readUrlTab(tabs) : undefined) ?? defaultTab ?? tabs?.[0]?.value ?? "",
  )
  const currentTabValue = activeTab ?? internalTab
  const currentTab = tabs?.find((t) => t.value === currentTabValue) ?? tabs?.[0]
  const [visitedTabs, setVisitedTabs] = useState<string[]>(() => (currentTab ? [currentTab.value] : []))
  const maw = width === "narrow" ? 720 : typeof width === "number" ? width : undefined

  useEffect(() => {
    if (!currentTab) return
    setVisitedTabs((prev) => (prev.includes(currentTab.value) ? prev : [...prev, currentTab.value]))
  }, [currentTab?.value])

  const handleTabChange = (next: string | null) => {
    if (!next) return
    if (activeTab === undefined) setInternalTab(next)
    if (syncTabToUrl && typeof window !== "undefined") {
      const url = new URL(window.location.href)
      if (next === tabs?.[0]?.value) {
        url.searchParams.delete("tab")
      } else {
        url.searchParams.set("tab", next)
      }
      window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`)
    }
    onTabChange?.(next)
  }

  return (
    <Stack gap="md" maw={maw}>
      <Stack gap={10}>
        {crumbs && crumbs.length > 0 && (
          <Breadcrumbs className="tn-crumbs" separatorMargin={6}>
            {crumbs.map((c, i) =>
              i === crumbs.length - 1 || !c.href ? (
                <Text key={`${c.label}-${i}`} size="xs" aria-current="page">
                  {c.label}
                </Text>
              ) : (
                <Anchor key={`${c.href}-${i}`} component={UILink} href={c.href} size="xs" c="dimmed">
                  {c.label}
                </Anchor>
              ),
            )}
          </Breadcrumbs>
        )}
        <div className="tn-page-header">
          <div className="tn-page-heading">
            <Group gap={6} wrap="nowrap">
              {back && (
                <ActionIcon variant="subtle" color="gray" aria-label="返回" onClick={back} ml={-6}>
                  <IconArrowLeft size={20} stroke={1.6} />
                </ActionIcon>
              )}
              <Title order={2} className="tn-page-title">
                {title}
              </Title>
            </Group>
            {description && (
              <Text c="dimmed" size="sm" mt={4}>
                {description}
              </Text>
            )}
          </div>
          <div className="tn-page-actions">
            {actions}
            {currentTab?.actions}
          </div>
        </div>
      </Stack>

      {children}

      {tabs && tabs.length > 0 && currentTab && (
        <Tabs value={currentTab.value} onChange={handleTabChange} className="tn-page-tabs">
          <Tabs.List>
            {tabs.map((t) => (
              <Tabs.Tab
                key={t.value}
                value={t.value}
                rightSection={
                  t.count ? (
                    <Badge
                      size="sm"
                      radius="xl"
                      variant="light"
                      color={t.alert ? "red" : "gray"}
                      circle={t.count < 10}
                      className="tn-page-tab-count"
                    >
                      {t.count}
                    </Badge>
                  ) : undefined
                }
              >
                {t.label}
              </Tabs.Tab>
            ))}
          </Tabs.List>
          {tabs.map((t) => (
            <Tabs.Panel key={t.value} value={t.value} pt="md">
              {visitedTabs.includes(t.value) &&
                (t.description ? (
                  <Stack gap="sm">
                    <Text c="dimmed" size="sm">
                      {t.description}
                    </Text>
                    {t.content}
                  </Stack>
                ) : (
                  t.content
                ))}
            </Tabs.Panel>
          ))}
        </Tabs>
      )}
    </Stack>
  )
}
