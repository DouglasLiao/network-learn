import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"

import delayExample from "./examples/atraso.py"
import { DELAYS, PING_FLOORS, SENDING_TIMES, SIGNAL_SPEEDS } from "./facts"

export const TRIP_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          O ping mede uma ida e volta. Num enlace livre, ela é feita de duas partes que costumam ser confundidas:
        </p>
        <ul>
          <li>
            <strong>Transmissão:</strong> tempo de pôr todos os bits no meio. Depende do tamanho do pacote e da taxa.
          </li>
          <li>
            <strong>Propagação:</strong> tempo que cada bit viaja. Depende da distância e do meio.
          </li>
        </ul>
        <h3>Mais taxa não é menos ping</h3>
        <p>
          Contratar uma internet dez vezes mais rápida faz os bits saírem mais depressa. A viagem continua igual. Num pacote
          pequeno e num caminho longo, quase tudo é viagem.
        </p>
        <h3>Quando a transmissão domina</h3>
        <p>
          Em enlaces lentos, com pacotes grandes, ou quando o destino está muito perto. Na mesma sala, a viagem leva
          nanossegundos, e até 1 Gb/s demora mais que isso para enviar um pacote.
        </p>
        <h3>O caminho importa</h3>
        <p>
          Um satélite geoestacionário fica a 36 mil km de altura, e o sinal sobe e desce na ida e na volta. Os de órbita baixa
          ficam a centenas de quilômetros. Neles o sinal anda no vácuo, 50% mais rápido que na fibra.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          Há um só enlace, sem roteadores, filas nem processamento, que na prática somam mais tempo. A fibra segue em linha
          reta. Os satélites baixos estão no lugar ideal e se falam direto. A cena não está em escala, e o tempo também não: um
          ping mais longo dura mais na tela, mas não na mesma proporção.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>As duas contas</h3>
        <ul>
          <li>
            Transmissão = bits do pacote ÷ taxa. São 1.500 bytes × 8 = 12.000 bits. A 1 Mb/s, 12 ms.
          </li>
          <li>Propagação = distância ÷ velocidade. São 1.000 km ÷ 200.000 km/s = 5 ms.</li>
        </ul>
        <p>O ping soma as duas e repete a soma na volta, porque a resposta tem o tamanho do pedido.</p>
        <h3>Os bits ocupam o caminho</h3>
        <p>
          Se a transmissão é mais longa que a viagem, o primeiro bit chega antes de o último sair, e o pacote cobre o caminho
          todo. Se é mais curta, o pacote é um trecho pequeno que atravessa o cabo.
        </p>
        <h3>As partes que faltam aqui</h3>
        <FactTable rows={DELAYS} />
        <p>
          As duas primeiras quase não mudam entre um ping e outro. A fila muda. O menor tempo de uma série é o que mais se
          aproxima do limite físico.
        </p>
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>A conta em Python</h3>
        <p>
          O mesmo cálculo do simulador, para 84 bytes. Da primeira para a segunda linha, a taxa sobe cem vezes:
        </p>
        <CodeBlock file="atraso.py" code={delayExample} />
        <h3>No seu terminal</h3>
        <p>
          Compare <code>ping -c 5 example.com</code> com <code>ping -c 5 -s 1400 example.com</code>. No Windows, use{" "}
          <code>-n</code> e <code>-l</code>. Num enlace rápido, os dois tempos quase se igualam.
        </p>
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <h3>Velocidade do sinal</h3>
        <FactTable rows={SIGNAL_SPEEDS} />
        <h3>Ida e volta, só de viagem</h3>
        <FactTable rows={PING_FLOORS} />
        <h3>Para pôr 1.500 bytes no meio</h3>
        <FactTable rows={SENDING_TIMES} />
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seções 1.2.2, os meios, e 1.4, os atrasos</li>
          <li>Forouzan, 4ª ed.: seções 3.6, desempenho, e 16.2, satélites</li>
        </ul>
      </>
    ),
  },
]
