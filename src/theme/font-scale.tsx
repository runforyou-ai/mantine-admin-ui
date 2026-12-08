// 排版字号缩放：独立于空间密度的纯文字倍率（default 1.0、large 1.08、xlarge 1.16）。

import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react"

export type FontScale = "default" | "large" | "xlarge"

export const FONT_SCALE_FACTORS: Record<FontScale, number> = {
  default: 1,
  large: 1.08,
  xlarge: 1.16,
}

export function isFontScale(value: unknown): value is FontScale {
  return value === "default" || value === "large" || value === "xlarge"
}

function applyFontScaleToDocument(scale: FontScale): void {
  if (typeof document === "undefined") return
  document.documentElement.setAttribute("data-tn-font-scale", scale)
}

function readStoredFontScale(key: string | undefined, fallback: FontScale): FontScale {
  if (!key || typeof window === "undefined") return fallback
  try {
    const raw = window.localStorage.getItem(key)
    return isFontScale(raw) ? raw : fallback
  } catch {
    return fallback
  }
}

function writeStoredFontScale(key: string | undefined, value: FontScale): void {
  if (!key || typeof window === "undefined") return
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // 隐私模式或存储受限时忽略持久化失败。
  }
}

export interface FontScaleContextValue {
  fontScale: FontScale
  scale: number
  setFontScale: (next: FontScale) => void
  enabled: boolean
}

const FontScaleContext = createContext<FontScaleContextValue>({
  fontScale: "default",
  scale: 1,
  setFontScale: () => {},
  enabled: false,
})

export interface FontScaleProviderProps {
  defaultFontScale?: FontScale
  storageKey?: string
  value?: FontScale
  onChange?: (next: FontScale) => void
  children: ReactNode
}

/** 管理当前应用的排版字号档位并同步至 documentElement。 */
export function FontScaleProvider({
  defaultFontScale = "default",
  storageKey,
  value,
  onChange,
  children,
}: FontScaleProviderProps): ReactNode {
  const controlled = value !== undefined
  const enabled = Boolean(storageKey || onChange)
  const [internal, setInternal] = useState<FontScale>(defaultFontScale)
  const fontScale = controlled ? value : internal

  useEffect(() => {
    if (controlled) {
      applyFontScaleToDocument(value)
      return
    }
    const stored = readStoredFontScale(storageKey, defaultFontScale)
    setInternal(stored)
    applyFontScaleToDocument(stored)
  }, [controlled, value, storageKey, defaultFontScale])

  useEffect(() => {
    if (controlled || !storageKey || typeof window === "undefined") return
    const onStorage = (event: StorageEvent) => {
      if (event.key !== storageKey) return
      const next = isFontScale(event.newValue) ? event.newValue : defaultFontScale
      setInternal(next)
      applyFontScaleToDocument(next)
    }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [controlled, storageKey, defaultFontScale])

  const setFontScale = useCallback(
    (next: FontScale) => {
      if (!isFontScale(next)) return
      if (!controlled) {
        setInternal(next)
        writeStoredFontScale(storageKey, next)
        applyFontScaleToDocument(next)
      }
      onChange?.(next)
    },
    [controlled, storageKey, onChange],
  )

  const ctx = useMemo<FontScaleContextValue>(
    () => ({
      fontScale,
      scale: FONT_SCALE_FACTORS[fontScale],
      setFontScale,
      enabled,
    }),
    [fontScale, setFontScale, enabled],
  )

  return <FontScaleContext.Provider value={ctx}>{children}</FontScaleContext.Provider>
}

/** 读取当前排版字号档位、倍率与切换函数。 */
export function useFontScale(): FontScaleContextValue {
  return useContext(FontScaleContext)
}
