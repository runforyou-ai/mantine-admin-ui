// 密钥输入框（SecretInput）：平时遮住中间字符，点击眼睛按钮切换完整展示与编辑。

import { ActionIcon, TextInput, type TextInputProps } from "@mantine/core"
import { IconEye, IconEyeOff } from "@tabler/icons-react"
import { type ChangeEvent, type ReactNode, useState } from "react"

export function maskSecret(value: string): string {
  if (!value) return ""
  if (value.length <= 8) return "•".repeat(value.length)
  return value.slice(0, 3) + "•".repeat(value.length - 7) + value.slice(-4)
}

export type SecretInputProps = Omit<TextInputProps, "value" | "onChange"> & {
  value?: string
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void
}

export function SecretInput({ value = "", onChange, rightSection, ...props }: SecretInputProps): ReactNode {
  const [shown, setShown] = useState(false)
  const editable = shown || value === ""
  return (
    <TextInput
      {...props}
      value={editable ? value : maskSecret(value)}
      onChange={
        editable
          ? (e) => {
              if (value === "") setShown(true)
              onChange?.(e)
            }
          : undefined
      }
      readOnly={!editable || props.readOnly}
      autoComplete="off"
      spellCheck={false}
      rightSection={
        value === "" ? (
          rightSection
        ) : (
          <ActionIcon
            variant="subtle"
            color="gray"
            aria-label={shown ? "隐藏密钥" : "显示密钥"}
            onClick={() => setShown((s) => !s)}
          >
            {shown ? <IconEyeOff size={16} stroke={1.6} /> : <IconEye size={16} stroke={1.6} />}
          </ActionIcon>
        )
      }
    />
  )
}
