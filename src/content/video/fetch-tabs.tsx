import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"

import connectionExample from "./examples/conexoes.py"
import { CDN_FACTS, HTTP_VERSIONS, OPENING_COSTS } from "./facts"

export const FETCH_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          Uma rede rápida não basta. Entre um pedido e a resposta passa uma <strong>ida e volta</strong>, e nesse tempo nada
          chega. Com centenas de partes, essas esperas se somam.
        </p>
        <h3>Três custos</h3>
        <ul>
          <li>
            <strong>Abrir a conexão:</strong> uma ida e volta para o TCP e outra para o TLS.
          </li>
          <li>
            <strong>Pedir:</strong> uma ida e volta até o primeiro byte.
          </li>
          <li>
            <strong>Acelerar:</strong> o TCP começa com poucos segmentos e dobra a cada ida e volta.
          </li>
        </ul>
        <h3>Três remédios</h3>
        <ul>
          <li>
            <strong>Manter a conexão:</strong> ela já está aberta e já acelerou.
          </li>
          <li>
            <strong>Pedir menos vezes:</strong> partes longas ou pedidos juntos.
          </li>
          <li>
            <strong>Aproximar o servidor:</strong> todos os custos encolhem. É o que faz uma CDN.
          </li>
        </ul>
        <h3>Partes longas têm um preço</h3>
        <p>O tocador só muda de qualidade entre uma parte e outra. Quanto mais longas, mais ele demora a reagir.</p>
        <h3>O que o simulador simplifica</h3>
        <p>
          Não há perdas, e as partes são baixadas sem pausa. Num vídeo real, com a reserva cheia, a conexão descansa entre os
          pedidos, e o TCP pode voltar a começar devagar. A rede é a mesma para as três distâncias, para que só a ida e volta
          mude.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>O HTTP aprendeu a esperar menos</h3>
        <FactTable rows={HTTP_VERSIONS} />
        <h3>Por que TCP, e não UDP puro</h3>
        <p>
          Na ligação, um pacote atrasado não serve mais. Aqui há segundos guardados: dá tempo de reenviar. E um vídeo comprimido
          sofre com perdas, porque cada imagem depende das anteriores.
        </p>
        <h3>CDN, as cópias por perto</h3>
        <FactTable rows={CDN_FACTS} />
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>Contar as conexões</h3>
        <p>
          O programa sobe um servidor no seu computador e pede cinco partes de duas formas. O servidor conta quantas conexões
          recebeu:
        </p>
        <CodeBlock file="conexoes.py" code={connectionExample} />
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <h3>O custo de começar</h3>
        <FactTable rows={OPENING_COSTS} />
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seções 2.2.2, 3.7 e 7.2.4</li>
          <li>Forouzan, 4ª ed.: seções 24.4 e 27.3</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc6928">RFC 6928</a>, a primeira janela
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc9112">RFC 9112</a>, o HTTP/1.1
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc9114">RFC 9114</a>, o HTTP/3
          </li>
        </ul>
      </>
    ),
  },
]
