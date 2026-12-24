import listEn from "./en/playlist.py"
import connectionEn from "./en/connections.py"
import copyEn from "./en/cdn.py"
import sizeEn from "./en/sizes.py"
import frameEn from "./en/frames.py"
import listPt from "./pt-BR/lista.py"
import connectionPt from "./pt-BR/conexoes.py"
import copyPt from "./pt-BR/cdn.py"
import sizePt from "./pt-BR/tamanhos.py"
import framePt from "./pt-BR/quadros.py"

export const EXAMPLES = {
  "pt-BR": {
    list: { file: "lista.py", code: listPt },
    connection: { file: "conexoes.py", code: connectionPt },
    copy: { file: "cdn.py", code: copyPt },
    size: { file: "tamanhos.py", code: sizePt },
    frame: { file: "quadros.py", code: framePt },
  },
  en: {
    list: { file: "playlist.py", code: listEn },
    connection: { file: "connections.py", code: connectionEn },
    copy: { file: "cdn.py", code: copyEn },
    size: { file: "sizes.py", code: sizeEn },
    frame: { file: "frames.py", code: frameEn },
  },
} as const
