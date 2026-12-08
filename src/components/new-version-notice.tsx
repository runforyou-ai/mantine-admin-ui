// NewVersionNotice：轮询版本接口并在发现新版本时于桌面端右下角（移动端顶部）提示刷新。

import { Affix, Button, Group, Paper, Text, Transition } from "@mantine/core"
import { useMediaQuery } from "@mantine/hooks"
import { type ReactNode, useCallback, useEffect, useState } from "react"

const MOBILE_QUERY = "(max-width: 47.99em)"

/** watchVersion 的配置项。 */
export interface VersionOptions {
  /** 当前页面正在运行的版本号；为空时不启动轮询。 */
  current: string
  /** 返回 {"version": "..."} 的版本检查接口地址。 */
  url: string
  /** 轮询间隔（毫秒），默认 60000。 */
  interval?: number
  /** 检测到新版本时触发一次并停止当前轮询。 */
  onNewVersion: (version: string) => void
  /** 自定义 fetch 实现。 */
  fetch?: typeof fetch
}

const activeCheckers = new Set<() => void>()
let dismissedVersion: string | null = null

/** 立即触发当前页面上所有活跃版本监听器的检查。 */
export function checkNewVersion(): void {
  for (const trigger of [...activeCheckers]) trigger()
}

/** 定期检查版本接口，返回停止监听的清理函数。 */
export function watchVersion(options: VersionOptions): () => void {
  const fetchFn = options.fetch ?? globalThis.fetch.bind(globalThis)
  let stopped = false
  let checking = false

  const check = async () => {
    if (stopped || checking || document.visibilityState === "hidden") return
    checking = true
    try {
      const res = await fetchFn(options.url, { cache: "no-store" })
      if (!res.ok) return
      const data = (await res.json()) as { version?: unknown }
      if (
        !stopped &&
        typeof data.version === "string" &&
        data.version !== "" &&
        data.version !== options.current &&
        data.version !== dismissedVersion
      ) {
        stop()
        options.onNewVersion(data.version)
      }
    } catch {
      // 网络波动或发布切换期间等待下一次检查。
    } finally {
      checking = false
    }
  }

  const trigger = () => void check()
  activeCheckers.add(trigger)
  const timer = setInterval(check, options.interval ?? 60_000)
  document.addEventListener("visibilitychange", trigger)
  window.addEventListener("online", trigger)
  window.addEventListener("vite:preloadError", trigger)

  const stop = () => {
    stopped = true
    activeCheckers.delete(trigger)
    clearInterval(timer)
    document.removeEventListener("visibilitychange", trigger)
    window.removeEventListener("online", trigger)
    window.removeEventListener("vite:preloadError", trigger)
  }

  void check()
  return stop
}

/** useNewVersion 的返回状态。 */
export interface NewVersion {
  /** 是否存在待刷新的新版本。 */
  available: boolean
  /** 检测到的最新版本号。 */
  latest: string | null
  /** 刷新页面载入新版本。 */
  reload: () => void
  /** 关闭提示并在本次会话内忽略该版本。 */
  dismiss: () => void
}

/** 监听版本接口并在发现新版本时通知组件。 */
export function useNewVersion(
  options: Partial<Pick<VersionOptions, "current" | "url" | "interval" | "fetch">> = {},
): NewVersion {
  const { current, url, interval, fetch: fetchFn } = options
  const [latest, setLatest] = useState<string | null>(null)

  useEffect(() => {
    if (!current || !url) return
    return watchVersion({
      current,
      url,
      interval,
      fetch: fetchFn,
      onNewVersion: (version) => setLatest(version),
    })
  }, [current, url, interval, fetchFn])

  const reload = useCallback(() => window.location.reload(), [])
  const dismiss = useCallback(() => {
    setLatest((prev) => {
      if (prev) dismissedVersion = prev
      return null
    })
  }, [])

  return { available: latest !== null, latest, reload, dismiss }
}

/** NewVersionNotice 组件属性。 */
export interface NewVersionNoticeProps {
  current?: string
  url?: string
  interval?: number
  fetch?: typeof fetch
  /** 提示文案，默认中文“有新版本可用，刷新后使用。”。 */
  message?: string
  /** 稍后按钮文案，默认“稍后”。 */
  laterLabel?: string
  /** 刷新按钮文案，默认“刷新”。 */
  reloadLabel?: string
}

/** 发现新版本时在桌面端右下角（移动端顶部）展示刷新提示卡片。 */
export function NewVersionNotice({
  message = "有新版本可用，刷新后使用。",
  laterLabel = "稍后",
  reloadLabel = "刷新",
  ...options
}: NewVersionNoticeProps): ReactNode {
  const v = useNewVersion(options)
  const mobile = useMediaQuery(MOBILE_QUERY, false)

  return (
    <Affix
      position={
        mobile ? { top: "calc(var(--tn-safe-top) + 12px)", left: 12, right: 12 } : { bottom: 16, right: 16 }
      }
    >
      <Transition mounted={v.available} transition={mobile ? "slide-down" : "slide-up"}>
        {(style) => (
          <Paper style={style} withBorder shadow="md" p="sm" radius="md" role="status">
            <Text size="sm">{message}</Text>
            <Group gap="xs" mt="xs" justify="flex-end">
              <Button size="xs" variant="default" onClick={v.dismiss}>
                {laterLabel}
              </Button>
              <Button size="xs" onClick={v.reload}>
                {reloadLabel}
              </Button>
            </Group>
          </Paper>
        )}
      </Transition>
    </Affix>
  )
}
