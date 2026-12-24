import { Box, EyeOff, Layers, ListChecks, Mail, Mouse, Route, type LucideIcon } from "lucide-react"

export type GuideTopic = { icon: LucideIcon, title: string, text: string }

/** How to use the site, in the order the reader comes across each part. */
export const GUIDE: readonly GuideTopic[] = [
  {
    icon: Mouse,
    title: "Role para avançar",
    text: "Cada rolagem leva à próxima parada: a câmera se afasta, mostra o mapa e se aproxima do novo lugar, onde o pacote percorre aquele trecho, repetidas vezes. Role para cima para voltar. No celular, as setas no canto da tela fazem o mesmo.",
  },
  {
    icon: Route,
    title: "Escolha a jornada",
    text: "No início, decida o que acompanhar: uma página, um ping, a entrada no Wi-Fi, um e-mail, uma ligação, um vídeo ou uma VPN. Cada jornada tem o próprio mapa, e a câmera viaja até ele.",
  },
  {
    icon: Layers,
    title: "Vá direto a uma lição",
    text: "O menu tem uma cor para cada lição e destaca a parada atual. Início volta ao começo.",
  },
  {
    icon: Mail,
    title: "Observe a mensagem",
    text: "Em cada parada, uma faixa mostra o que envolve o pedido naquele ponto. Um espaço tracejado é um cabeçalho ausente.",
  },
  {
    icon: EyeOff,
    title: "Oculte o painel",
    text: "O olho no canto do painel esconde o texto e deixa a cena ocupar a tela. Mostrar painel traz o texto de volta.",
  },
  {
    icon: Box,
    title: "Explore no simulador",
    text: "Toda lição tem um simulador, com controles, explicações e um exemplo para executar. Gire e aproxime a cena pelos botões de câmera.",
  },
  {
    icon: ListChecks,
    title: "Cumpra as missões",
    text: "São três por lição. Ao cumprir todas, a lição conta como concluída. O progresso fica salvo só neste navegador.",
  },
]
