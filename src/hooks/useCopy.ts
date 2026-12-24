import { useEffect, useState } from "react"

import { COPY_FEEDBACK_TIME } from "@/constants/interface"

/** Copies text and tells for a moment how it went. Browsers only allow it over HTTPS or on localhost. */
export function useCopy(text: string) {
  const [result, setResult] = useState<{ copied: boolean } | null>(null)

  useEffect(() => {
    if (!result) return
    const timer = setTimeout(() => setResult(null), COPY_FEEDBACK_TIME)
    return () => clearTimeout(timer)
  }, [result])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setResult({ copied: true })
    } catch {
      setResult({ copied: false })
    }
  }

  return { copy, result }
}
