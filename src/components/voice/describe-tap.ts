import type { TapSettings } from "@/engines/voice/wiretap"

/** What Eve can tell once the call is over. */
export function describeTap({ cipher, coding }: TapSettings, sentence: number, guessed: number | null) {
  if (cipher === "plain") return "open"
  if (guessed === null) return coding === "variable" ? "sizesSeen" : "hiss"
  if (coding === "fixed") return guessed === sentence ? "lucky" : "unlucky"
  return guessed === sentence ? "right" : "wrong"
}
