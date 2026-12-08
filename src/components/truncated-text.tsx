// 表格单元格中的长文本：只显示一行，被截断时桌面悬停或触屏点击弹出可复制全文卡片。

import { Box, Popover, Text } from "@mantine/core"
import { useElementSize } from "@mantine/hooks"
import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react"

const cardPadding = 12

/** TruncatedText 的属性。 */
export interface TruncatedTextProps {
  /** 要显示的文字。 */
  value: string
  /** 文字撑开列宽的上限（px），默认 320。 */
  maxWidth?: number
  /** 列变窄时的下限（px），默认 120。 */
  minWidth?: number
}

/** 表格单元格中的长文本：单行截断，被截断时桌面悬停或移动端点击弹出可复制全文。 */
export function TruncatedText({ value, maxWidth = 320, minWidth = 120 }: TruncatedTextProps): ReactNode {
  const { ref, width } = useElementSize()
  const text = useRef<HTMLParagraphElement>(null)
  const [truncated, setTruncated] = useState(false)
  const [opened, setOpened] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  const clearTimer = () => {
    if (timer.current !== undefined) {
      window.clearTimeout(timer.current)
      timer.current = undefined
    }
  }
  useEffect(
    () => () => {
      if (timer.current !== undefined) window.clearTimeout(timer.current)
    },
    [],
  )

  useLayoutEffect(() => {
    const el = text.current
    if (el) setTruncated(el.scrollWidth > el.clientWidth)
  }, [width, value])

  const openLater = () => {
    if (!truncated) return
    clearTimer()
    timer.current = window.setTimeout(() => setOpened(true), 300)
  }
  const closeLater = () => {
    clearTimer()
    timer.current = window.setTimeout(() => setOpened(false), 200)
  }

  return (
    <Popover
      opened={truncated && opened}
      onChange={setOpened}
      disabled={!truncated}
      width={Math.max(width + 2 * cardPadding, 180)}
      offset={{ mainAxis: 8, crossAxis: -cardPadding }}
      position="top-start"
      shadow="md"
    >
      <Popover.Target>
        <Box
          ref={ref}
          pos="relative"
          style={truncated ? { cursor: "pointer" } : undefined}
          onMouseEnter={openLater}
          onMouseLeave={closeLater}
          onClick={(e) => {
            if (!truncated) return
            e.stopPropagation()
            clearTimer()
            setOpened((o) => !o)
          }}
        >
          <Text
            span
            size="sm"
            display="block"
            maw={maxWidth}
            aria-hidden
            style={{ visibility: "hidden", overflowWrap: "anywhere", height: "1lh", overflow: "hidden" }}
          >
            {value}
          </Text>
          <Text
            span
            size="sm"
            display="block"
            maw={minWidth}
            h={0}
            aria-hidden
            style={{ visibility: "hidden", whiteSpace: "nowrap", overflow: "hidden" }}
          >
            {value}
          </Text>
          <Text ref={text} span size="sm" pos="absolute" inset={0} truncate="end">
            {value}
          </Text>
        </Box>
      </Popover.Target>
      <Popover.Dropdown
        bg="var(--mantine-color-dark-filled)"
        bd="none"
        px={cardPadding}
        maw="calc(100vw - 24px)"
        onMouseEnter={clearTimer}
        onMouseLeave={closeLater}
        onClick={(e) => e.stopPropagation()}
      >
        <Text size="sm" c="white" style={{ whiteSpace: "pre-wrap", wordBreak: "break-word", userSelect: "text" }}>
          {value}
        </Text>
      </Popover.Dropdown>
    </Popover>
  )
}
