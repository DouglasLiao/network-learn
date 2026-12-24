import doorEn from "./en/door.py"
import splitEn from "./en/names.py"
import outageEn from "./en/tcp_in_tcp.py"
import tunnelEn from "./en/tunnel.py"
import windowEn from "./en/window.py"
import windowPt from "./pt-BR/janela.py"
import splitPt from "./pt-BR/nomes.py"
import doorPt from "./pt-BR/porta.py"
import outagePt from "./pt-BR/tcp_em_tcp.py"
import tunnelPt from "./pt-BR/tunel.py"

export const EXAMPLES = {
  "pt-BR": {
    split: { file: "nomes.py", code: splitPt },
    outage: { file: "tcp_em_tcp.py", code: outagePt },
    tunnel: { file: "tunel.py", code: tunnelPt },
    window: { file: "janela.py", code: windowPt },
    door: { file: "porta.py", code: doorPt },
  },
  en: {
    split: { file: "names.py", code: splitEn },
    outage: { file: "tcp_in_tcp.py", code: outageEn },
    tunnel: { file: "tunnel.py", code: tunnelEn },
    window: { file: "window.py", code: windowEn },
    door: { file: "door.py", code: doorEn },
  },
} as const
