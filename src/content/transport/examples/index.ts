import lossEn from "./en/send_with_loss.py"
import requestEn from "./en/http_request.py"
import lossPt from "./pt-BR/envio_com_perda.py"
import requestPt from "./pt-BR/pedido_http.py"

export const EXAMPLES = {
  "pt-BR": {
    loss: { file: "envio_com_perda.py", code: lossPt },
    request: { file: "pedido_http.py", code: requestPt },
  },
  en: {
    loss: { file: "send_with_loss.py", code: lossEn },
    request: { file: "http_request.py", code: requestEn },
  },
} as const
