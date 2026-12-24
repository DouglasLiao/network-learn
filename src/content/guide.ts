import { Box, EyeOff, Languages, Layers, ListChecks, Mail, Mouse, Pause, Route } from "lucide-react"

/** How to use the site, in the order the reader comes across each part. The texts are in `common.guide.topics`. */
export const GUIDE = [
  { id: "scroll", icon: Mouse },
  { id: "journey", icon: Route },
  { id: "menu", icon: Layers },
  { id: "message", icon: Mail },
  { id: "panel", icon: EyeOff },
  { id: "motion", icon: Pause },
  { id: "lab", icon: Box },
  { id: "missions", icon: ListChecks },
  { id: "language", icon: Languages },
] as const
