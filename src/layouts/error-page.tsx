// 统一错误页：支持 403、404、500、网络错误与自定义状态码展示。

import { Button, Group, Stack, Text, Title } from "@mantine/core"
import type { ReactNode } from "react"
import { UILink } from "../router/context"

export type ErrorPageKind = "forbidden" | "not_found" | "server" | "network"

const defaults: Record<ErrorPageKind, { code: string; title: string; description: string }> = {
  forbidden: {
    code: "403",
    title: "无权访问",
    description: "当前账号缺少查看该页面或执行该操作的权限。",
  },
  not_found: {
    code: "404",
    title: "页面不存在",
    description: "访问的页面或资源不存在，或已被移除。",
  },
  server: {
    code: "500",
    title: "服务暂时不可用",
    description: "服务端处理请求时发生异常，请稍后重试。",
  },
  network: {
    code: "",
    title: "网络连接异常",
    description: "无法连接服务器，请检查网络状态后重试。",
  },
}

export interface ErrorPageProps {
  kind?: ErrorPageKind
  status?: number
  title?: ReactNode
  description?: ReactNode
  homeHref?: string
  homeLabel?: string
  actions?: ReactNode
  requestId?: string
}

function kindFromStatus(status?: number): ErrorPageKind {
  if (status === 403) return "forbidden"
  if (status === 404) return "not_found"
  return "server"
}

/** 统一错误页。 */
export function ErrorPage({
  kind,
  status,
  title,
  description,
  homeHref = "/",
  homeLabel = "返回首页",
  actions,
  requestId,
}: ErrorPageProps): ReactNode {
  const resolvedKind = kind ?? kindFromStatus(status)
  const copy = defaults[resolvedKind]
  const code = status ? String(status) : copy.code

  return (
    <div className="tn-error" role={resolvedKind === "server" || resolvedKind === "network" ? "alert" : undefined}>
      <Stack align="center" gap="sm" maw={420}>
        {code && <div className="tn-error-code">{code}</div>}
        <Title order={3}>{title ?? copy.title}</Title>
        <Text component="div" c="dimmed" size="sm">
          {description ?? copy.description}
        </Text>
        <Group mt="md" gap="sm">
          {actions ?? (
            <Button component={UILink} href={homeHref} variant="default">
              {homeLabel}
            </Button>
          )}
        </Group>
        {requestId && (
          <Text size="xs" c="dimmed" mt="md" ff="monospace">
            请求 ID：{requestId}
          </Text>
        )}
      </Stack>
    </div>
  )
}
