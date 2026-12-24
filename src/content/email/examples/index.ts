import checkEn from "./en/check_sender.py"
import orderEn from "./en/choose_mx.py"
import serverEn from "./en/mail_server.py"
import messageEn from "./en/message.py"
import repeatedEn from "./en/repeated.py"
import devicesEn from "./en/two_devices.py"
import serverPt from "./pt-BR/correio.py"
import devicesPt from "./pt-BR/dois_aparelhos.py"
import orderPt from "./pt-BR/escolhe_mx.py"
import messagePt from "./pt-BR/mensagem.py"
import checkPt from "./pt-BR/remetente.py"
import repeatedPt from "./pt-BR/repetida.py"

export const EXAMPLES = {
  "pt-BR": {
    server: { file: "correio.py", code: serverPt },
    message: { file: "mensagem.py", code: messagePt },
    repeated: { file: "repetida.py", code: repeatedPt },
    order: { file: "escolhe_mx.py", code: orderPt },
    check: { file: "remetente.py", code: checkPt },
    devices: { file: "dois_aparelhos.py", code: devicesPt },
  },
  en: {
    server: { file: "mail_server.py", code: serverEn },
    message: { file: "message.py", code: messageEn },
    repeated: { file: "repeated.py", code: repeatedEn },
    order: { file: "choose_mx.py", code: orderEn },
    check: { file: "check_sender.py", code: checkEn },
    devices: { file: "two_devices.py", code: devicesEn },
  },
} as const
