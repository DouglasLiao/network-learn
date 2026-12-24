import { TWIN_SITES, type ProtectionId } from "@/constants/wifi"
import type { TwinOutcome, TwinSettings } from "@/engines/wifi/wiretap"
import type { Choice } from "@/hooks/useTwin"

type RecordingFacts = { protection: ProtectionId, leaked: boolean, opened: boolean }

/** What came of a recording, once it is over. */
export function describeRecording({ protection, leaked, opened }: RecordingFacts) {
  if (protection === "open") {
    return {
      title: "Eva leu na hora",
      detail: "Sem senha na rede, nada é cifrado no ar. Só o HTTPS ainda esconde o que vai para o site.",
    }
  }
  if (!leaked) {
    return {
      title: "Gravado, mas fechado",
      detail: "Eva guardou os quadros e não entende nenhum. E se um dia alguém contar a senha da rede a ela?",
    }
  }
  if (opened) {
    return {
      title: "A gravação antiga se abriu",
      detail: "No WPA2, a senha e os números da entrada bastam para refazer a chave daquela tarde. O HTTPS seguiu fechado.",
    }
  }
  return protection === "wpa3"
    ? {
        title: "A senha chegou tarde",
        detail: "No WPA3, a chave também saiu de dois segredos sorteados e jogados fora. É o sigilo futuro.",
      }
    : {
        title: "Falta uma peça para Eva",
        detail: "Ela tem a senha, mas não gravou a entrada. No WPA2, bastaria ela ouvir você entrar de novo.",
      }
}

const { host: BANK } = TWIN_SITES[1]

/** How a visit through the false network ended. */
export function describeTwin({ protection, site }: TwinSettings, outcome: TwinOutcome, choice: Choice) {
  if (outcome === "refused") {
    return {
      title: "A rede falsa foi recusada",
      detail: "O nome é igual, mas Eva não sabe a senha. A conta das chaves não bate, e o notebook não entra.",
    }
  }
  if (outcome === "warned" && choice === null) {
    return {
      title: "O navegador parou: certificado inválido",
      detail: `Eva responde no lugar de ${BANK}, mas ela mesma assinou o certificado. A senha ainda não saiu. E agora?`,
    }
  }
  if (outcome === "warned" && choice === "back") {
    return {
      title: "Você voltou, e a senha ficou com você",
      detail: "A rede era falsa, e mesmo assim o HTTPS protegeu. O aviso do navegador é a última barreira.",
    }
  }
  if (outcome === "warned") {
    return {
      title: "Eva leu a senha do banco",
      detail: "Ao ignorar o aviso, você cifrou a conversa com ela, e não com o banco.",
    }
  }
  if (site === "http") {
    return {
      title: "Eva leu a senha do clube",
      detail: "Tudo passa por ela, e sem HTTPS nada esconde o conteúdo. Ela também poderia trocar a página.",
    }
  }
  return {
    title: "Eva só viu o nome do site",
    detail: `Ela levou os pacotes, mas a cifra vai até ${BANK}.${protection === "open" ? "" : " A cifra do Wi-Fi não ajudou, porque terminava nela."}`,
  }
}
