// 表格卡片容器（TableCard）：统一外框、表头底色与横向滚动。

import { Table } from "@mantine/core"
import type { ReactNode } from "react"

export interface TableCardProps {
  minWidth: number
  className?: string
  children: ReactNode
}

export function TableCard({ minWidth, className, children }: TableCardProps): ReactNode {
  return (
    <Table.ScrollContainer
      minWidth={minWidth}
      type="native"
      className={className ? `tn-table-card ${className}` : "tn-table-card"}
    >
      {children}
    </Table.ScrollContainer>
  )
}
