// 统一错误页：支持 403、404、500、网络错误、发版旧代码块失效检测与自定义状态码展示。

import { Button, Group, Stack, Text, Title } from "@mantine/core"
import type { ReactNode } from "react"
import { UILink } from "../router/context"

const chunkLoadErrorPattern =
  /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Unable to preload CSS/i

/** 报告 err 是否是发布新版本后旧代码块或样式表失效导致的加载失败。 */
export function isChunkLoadError(err: unknown): boolean {
  const message = err instanceof Error ? err.message : typeof err === "string" ? err : ""
  return chunkLoadErrorPattern.test(message)
}

export type ErrorPageKind = "forbidden" | "not_found" | "server" | "network"

const defaults: Record<ErrorPageKind, { code: string; title: string; description: string }> = {
  forbidden: {
    code: "403",
    title: "没有访问权限",
    description: "你的账号没有打开这个页面的权限，需要时请联系管理员。",
  },
  not_found: {
    code: "404",
    title: "页面不存在",
    description: "地址可能输错了，或者页面已经被移除。",
  },
  server: {
    code: "500",
    title: "出了点问题",
    description: "服务暂时没有响应，请稍后重试。问题持续出现时请联系我们。",
  },
  network: {
    code: "",
    title: "网络连接失败",
    description: "请检查网络连接，然后重试。",
  },
}

export interface ErrorPageProps {
  kind?: ErrorPageKind
  status?: number
  title?: ReactNode
  description?: ReactNode
  homeHref?: string
  homeLabel?: string
  /** 500/网络错误时的重试回调；传入后主按钮渲染“重试”。 */
  onRetry?: () => void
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
  homeLabel = "回到首页",
  onRetry,
  actions,
  requestId,
}: ErrorPageProps): ReactNode {
  const resolvedKind = kind ?? kindFromStatus(status)
  const copy = defaults[resolvedKind]
  const code = status ? String(status) : copy.code
  const resolvedDescription =
    typeof description === "string" && description.trim() === "" ? copy.description : (description ?? copy.description)

  const defaultActions =
    (resolvedKind === "server" || resolvedKind === "network") && onRetry ? (
      <Button onClick={onRetry}>重试</Button>
    ) : (
      <Button component={UILink} href={homeHref} variant="default">
        {homeLabel}
      </Button>
    )

  return (
    <div className="tn-error" role={resolvedKind === "server" || resolvedKind === "network" ? "alert" : undefined}>
      <Stack align="center" gap="sm" maw={420}>
        {code && <div className="tn-error-code">{code}</div>}
        <Title order={3}>{title ?? copy.title}</Title>
        <Text component="div" c="dimmed" size="sm">
          {resolvedDescription}
        </Text>
        <Group mt="md" gap="sm">
          {actions ?? defaultActions}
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
