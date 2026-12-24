import inviteEn from "./en/invite.py"
import packetEn from "./en/rtp.py"
import queueEn from "./en/link_queue.py"
import stunEn from "./en/stun.py"
import waitEn from "./en/playout_delay.py"
import invitePt from "./pt-BR/convite.py"
import packetPt from "./pt-BR/rtp.py"
import queuePt from "./pt-BR/fila.py"
import stunPt from "./pt-BR/stun.py"
import waitPt from "./pt-BR/espera.py"

export const EXAMPLES = {
  "pt-BR": {
    invite: { file: "convite.py", code: invitePt },
    packet: { file: "rtp.py", code: packetPt },
    queue: { file: "fila.py", code: queuePt },
    stun: { file: "stun.py", code: stunPt },
    wait: { file: "espera.py", code: waitPt },
  },
  en: {
    invite: { file: "invite.py", code: inviteEn },
    packet: { file: "rtp.py", code: packetEn },
    queue: { file: "link_queue.py", code: queueEn },
    stun: { file: "stun.py", code: stunEn },
    wait: { file: "playout_delay.py", code: waitEn },
  },
} as const
