import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"

import rangeExample from "./examples/alcance.py"
import { DECIBEL_STEPS, RADIO_BANDS, SIGNAL_LEVELS } from "./facts"

export const COVERAGE_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          A velocidade do Wi-Fi não é fixa. O rádio mede o que chega e escolhe a <strong>modulação</strong>: quantos bits cada
          símbolo leva. Com sinal limpo, são oito. No limite do alcance, só um.
        </p>
        <h3>O que enfraquece o sinal</h3>
        <ul>
          <li>
            <strong>Distância:</strong> a onda se espalha, e cada antena pega uma parte menor.
          </li>
          <li>
            <strong>Paredes:</strong> cada uma fica com um pedaço, e cobra mais das faixas altas.
          </li>
          <li>
            <strong>Ruído:</strong> existe sempre. O que importa é quanto o sinal sobra acima dele.
          </li>
        </ul>
        <h3>Faixa alta ou baixa?</h3>
        <p>
          Em 5 e 6 GHz os canais são mais largos: cabe mais de uma vez só, e a velocidade de perto é bem maior. Longe do
          roteador, a faixa de 2,4 GHz ganha, porque atravessa melhor as paredes.
        </p>
        <h3>O vizinho</h3>
        <p>
          No <strong>mesmo canal</strong>, os rádios se entendem e se revezam. Num canal <strong>vizinho</strong>, um só ouve
          chiado do outro, e os dois se atrapalham. Por isso, em 2,4 GHz, usam-se os canais 1, 6 e 11.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          O sinal cai com a distância e com as paredes, todas iguais, sem reflexos, móveis nem portas. O vizinho fala o tempo
          todo, o que é o pior caso. As três faixas usam a conta do Wi-Fi 5, com uma antena de cada lado e a mesma potência.
          A taxa é a do ar: na prática, sobra pouco mais da metade para os seus dados.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>Como o rádio escolhe a taxa</h3>
        <p>
          Cada quadro pede uma confirmação. Se algumas não vêm, o rádio desce um degrau: menos bits por símbolo, ou mais bits de
          correção. Se tudo chega, ele tenta subir. A norma define os degraus, e cada fabricante decide quando mudar.
        </p>
        <h3>O que quer dizer 64-QAM 3/4</h3>
        <p>
          São 64 formas de onda diferentes, então cada uma vale 6 bits. De cada 4 bits enviados, 3 são dados, e o resto serve
          para consertar erros.
        </p>
        <h3>A conta em decibéis</h3>
        <p>O decibel compara duas potências. Perdas em sequência só se somam:</p>
        <FactTable rows={DECIBEL_STEPS} />
        <h3>Canais que se cobrem</h3>
        <p>
          Em 2,4 GHz, os números andam de 5 em 5 MHz, mas cada rede ocupa 20. Entre duas redes que não se tocam há uma diferença
          de pelo menos quatro números.
        </p>
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>A conta do simulador</h3>
        <p>O programa refaz o caminho do sinal até a velocidade. Mude a distância e as paredes:</p>
        <CodeBlock file="alcance.py" code={rangeExample} />
        <p>
          Com 12 metros e quatro paredes, ele mostra 58 Mb/s em 2,4 GHz e zero em 5 GHz. A 3 metros, 5 GHz ganha por 351 a 78.
        </p>
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <h3>As faixas</h3>
        <FactTable rows={RADIO_BANDS} />
        <h3>Quanto sinal é bom</h3>
        <p>Valores aproximados. Quanto mais perto de zero, mais forte:</p>
        <FactTable rows={SIGNAL_LEVELS} />
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seções 6.2, 6.3.1, os canais, e 6.3.5, a adaptação da taxa</li>
          <li>Forouzan, 4ª ed.: seções 3.4, os decibéis, 5.1, a modulação, e 14.1</li>
          <li>IEEE 802.11, a norma</li>
        </ul>
      </>
    ),
  },
]
