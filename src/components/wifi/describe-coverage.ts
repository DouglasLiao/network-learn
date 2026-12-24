import type { Reading } from "@/engines/wifi/coverage"

const inWalls = (walls: number) =>
  walls === 0 ? "sem parede no caminho" : walls === 1 ? "com uma parede no caminho" : `com ${walls} paredes no caminho`

/** What the notebook gets where it is, and why. */
export function describeCoverage({ modulation, impact, walls }: Reading, room: string) {
  const place = `${room}, ${inWalls(walls)}`
  if (!modulation) {
    return {
      title: `${place}: sem ligação`,
      detail:
        impact === "noise"
          ? "O vizinho fala num canal que cobre parte do seu. Aqui, a voz dele abafa a do seu roteador."
          : "O sinal chega fraco demais até para a modulação mais simples. Uma faixa mais baixa atravessa melhor.",
    }
  }
  const title = `${place}: ${modulation.name}, ${modulation.bits} ${modulation.bits === 1 ? "bit" : "bits"} por símbolo`
  switch (impact) {
    case "turns":
      return { title, detail: "O vizinho usa o mesmo canal. Os rádios se ouvem e falam um de cada vez: sobra metade do tempo." }
    case "noise":
      return { title, detail: "Os canais se cobrem em parte. Um não entende o outro, os dois falam juntos, e o vizinho vira ruído." }
    case "faint":
      return { title, detail: "O vizinho fala em cima do seu canal, mas chega tão fraco perto do seu sinal que não atrapalha." }
    case "away":
      return { title, detail: "O vizinho está longe do seu canal. Só contam a distância, as paredes e a faixa." }
  }
}
