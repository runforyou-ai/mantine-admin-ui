// 轻量路由适配器：让布局壳层与页面组件脱离具体路由库，默认通过 Inertia 或原生 <a> 工作。

import { Anchor, type AnchorProps } from "@mantine/core"
import { createContext, type MouseEventHandler, type ReactNode, useContext } from "react"

export interface UILinkProps {
  href: string
  className?: string
  onClick?: MouseEventHandler<Element>
  children?: ReactNode
  "aria-label"?: string
  "data-active"?: boolean
}

export type UILinkComponent = (props: UILinkProps) => ReactNode

export interface UIRouterAdapter {
  /** 当前页面完整路径（不含查询串或含查询串均可，组件内部会做归一化）。 */
  pathname: string
  /** 执行路由跳转。 */
  navigate: (href: string, options?: { replace?: boolean }) => void
  /** 链接渲染组件。 */
  Link: UILinkComponent
}

function DefaultLink({ href, children, ...rest }: UILinkProps): ReactNode {
  return (
    <a href={href} {...rest}>
      {children}
    </a>
  )
}

const defaultAdapter: UIRouterAdapter = {
  pathname: typeof window !== "undefined" ? window.location.pathname : "/",
  navigate: (href, options) => {
    if (typeof window === "undefined") return
    if (options?.replace) {
      window.location.replace(href)
    } else {
      window.location.assign(href)
    }
  },
  Link: DefaultLink,
}

const UIRouterContext = createContext<UIRouterAdapter>(defaultAdapter)

export function UIRouterProvider({
  adapter,
  children,
}: {
  adapter: UIRouterAdapter
  children: ReactNode
}): ReactNode {
  return <UIRouterContext.Provider value={adapter}>{children}</UIRouterContext.Provider>
}

export function useUIRouter(): UIRouterAdapter {
  return useContext(UIRouterContext)
}

/** 归一化路径：去掉查询串与末尾斜杠（根路径保留 "/"）。 */
export function normalizePath(path: string): string {
  const clean = path.split("?")[0]?.split("#")[0] ?? "/"
  if (clean.length > 1 && clean.endsWith("/")) return clean.slice(0, -1)
  return clean || "/"
}

/** 使用当前路由适配器的基础链接。 */
export function UILink(props: UILinkProps): ReactNode {
  const { Link } = useUIRouter()
  return <Link {...props} />
}

/** Mantine Anchor 风格的应用内链接。 */
export function AnchorLink({
  href,
  children,
  ...props
}: AnchorProps & { href: string; children?: ReactNode }): ReactNode {
  return (
    <Anchor component={UILink} href={href} {...props}>
      {children}
    </Anchor>
  )
}
