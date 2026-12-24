import commandsEn from "./en/ping.sh"
import hopsEn from "./en/hops.py"
import delayEn from "./en/delay.py"
import echoEn from "./en/echo.py"
import arpEn from "./en/arp.py"
import neighborsEn from "./en/neighbors.sh"
import rulesEn from "./en/icmp_filter.sh"
import limitEn from "./en/limit.py"
import commandsPt from "./pt-BR/ping.sh"
import hopsPt from "./pt-BR/saltos.py"
import delayPt from "./pt-BR/atraso.py"
import echoPt from "./pt-BR/eco.py"
import arpPt from "./pt-BR/arp.py"
import neighborsPt from "./pt-BR/vizinhos.sh"
import rulesPt from "./pt-BR/filtro_icmp.sh"
import limitPt from "./pt-BR/limite.py"

export const EXAMPLES = {
  "pt-BR": {
    commands: { file: "ping.sh", code: commandsPt },
    hops: { file: "saltos.py", code: hopsPt },
    delay: { file: "atraso.py", code: delayPt },
    echo: { file: "eco.py", code: echoPt },
    arp: { file: "arp.py", code: arpPt },
    neighbors: { file: "vizinhos.sh", code: neighborsPt },
    rules: { file: "filtro_icmp.sh", code: rulesPt },
    limit: { file: "limite.py", code: limitPt },
  },
  en: {
    commands: { file: "ping.sh", code: commandsEn },
    hops: { file: "hops.py", code: hopsEn },
    delay: { file: "delay.py", code: delayEn },
    echo: { file: "echo.py", code: echoEn },
    arp: { file: "arp.py", code: arpEn },
    neighbors: { file: "neighbors.sh", code: neighborsEn },
    rules: { file: "icmp_filter.sh", code: rulesEn },
    limit: { file: "limit.py", code: limitEn },
  },
} as const
