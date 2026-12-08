// Inertia v3 集成入口：提供顶层进度条绑定、UIRouterProvider 桥接与一次性 Flash 消息通知桥接。

import { Link as InertiaLink, router, usePage } from "@inertiajs/react"
import { notifications } from "@mantine/notifications"
import { NavigationProgress, nprogress } from "@mantine/nprogress"
import { type ReactNode, useEffect, useMemo, useRef } from "react"
import { type UILinkProps, type UIRouterAdapter, UIRouterProvider } from "./router/context"

let progressBound = false

/** 将 Inertia 页面导航事件绑定到 Mantine 顶部进度条，重复调用幂等。 */
export function bindInertiaProgress(): void {
  if (progressBound) return
  progressBound = true
  router.on("start", () => nprogress.start())
  router.on("finish", () => nprogress.complete())
}

/** 渲染顶部导航进度条并自动绑定 Inertia 导航事件，放在 UIProvider 内、App 外层即可。 */
export function InertiaProgress(): ReactNode {
  useEffect(() => {
    bindInertiaProgress()
  }, [])
  return <NavigationProgress />
}

function InertiaUILink({ href, children, ...rest }: UILinkProps): ReactNode {
  return (
    <InertiaLink href={href} {...rest}>
      {children}
    </InertiaLink>
  )
}

/** 构造基于 @inertiajs/react 的路由适配器，需在 Inertia <App> 内部调用。 */
export function useInertiaRouterAdapter(): UIRouterAdapter {
  const { url } = usePage()
  return useMemo<UIRouterAdapter>(
    () => ({
      pathname: url,
      navigate: (href, options) => {
        router.visit(href, { replace: options?.replace })
      },
      Link: InertiaUILink,
    }),
    [url],
  )
}

/** 监听 Inertia 一次性 Flash 消息（flash.success / flash.error / props.status）并弹出 Mantine 通知。 */
export function InertiaFlashBridge(): null {
  const page = usePage<{ status?: string }>()
  const lastSignature = useRef("")

  useEffect(() => {
    const flash = (page as unknown as { flash?: Record<string, unknown> }).flash ?? {}
    const success = typeof flash.success === "string" ? flash.success : ""
    const error = typeof flash.error === "string" ? flash.error : ""
    const status = typeof page.props.status === "string" ? page.props.status : ""
    const signature = `${page.url}|${success}|${error}|${status}`
    if (signature === lastSignature.current) return
    lastSignature.current = signature

    if (success) {
      notifications.show({ color: "green", message: success })
    }
    if (error) {
      notifications.show({ color: "red", message: error })
    }
    if (status) {
      notifications.show({ color: "bright-blue", message: status })
    }
  }, [page])

  return null
}

/** 在 Inertia 页面或布局内部提供 UIRouterProvider 与自动 Flash 通知桥接。 */
export function InertiaBridge({
  flash = true,
  children,
}: {
  flash?: boolean
  children: ReactNode
}): ReactNode {
  const adapter = useInertiaRouterAdapter()
  return (
    <UIRouterProvider adapter={adapter}>
      {flash && <InertiaFlashBridge />}
      {children}
    </UIRouterProvider>
  )
}
