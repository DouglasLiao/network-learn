import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"

import queueExample from "./examples/fila.py"
import { PACKET_MARKS, QUEUE_NUMBERS, QUEUE_RULES } from "./facts"

export const QUEUE_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          A voz sai do telefone num ritmo certo: um pacote a cada 20 ms. Quem estraga o ritmo é a <strong>fila</strong> de
          cada roteador, porque ela muda de tamanho o tempo todo.
        </p>
        <h3>De onde vem a variação</h3>
        <p>
          O enlace leva um pacote por vez. Se um download enche a fila, a voz espera atrás dele. O pacote seguinte pode achar a
          fila vazia. A diferença entre as duas esperas é o <strong>jitter</strong>.
        </p>
        <h3>Três jeitos de organizar a saída</h3>
        <ul>
          <li>
            <strong>Fila única:</strong> quem chega antes sai antes. É justa com os pacotes e ruim para a voz.
          </li>
          <li>
            <strong>Voz primeiro:</strong> ela passa à frente. Com voz demais, o download quase para.
          </li>
          <li>
            <strong>Meio a meio:</strong> cada lado tem metade garantida. A voz só está segura enquanto couber na dela.
          </li>
        </ul>
        <h3>Nem a prioridade zera a espera</h3>
        <p>
          Um pacote que começou a sair não é interrompido. Num enlace lento, os 1500 bytes de um download tomam mais tempo que
          os 20 ms de som de um pacote de voz.
        </p>
        <h3>Fila curta ou comprida?</h3>
        <p>
          A comprida guarda tudo e faz esperar. A curta quase não faz esperar, mas enche logo, e quem chega é descartado, voz
          inclusive.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          O download chega em rajadas fixas; o TCP real diminuiria o ritmo ao perder pacotes. Só a fila de um roteador aparece,
          e cada enlace do caminho tem a sua. Os lugares contam pacotes, não bytes. Os cabeçalhos do enlace ficaram fora da
          conta.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>Quem sai agora?</h3>
        <FactTable rows={QUEUE_RULES} />
        <p>
          Nos três casos, o enlace nunca fica parado se há alguém esperando. Muda só quem sai primeiro. Nenhuma regra faz caber
          mais do que ele leva.
        </p>
        <h3>Como o roteador sabe que é voz</h3>
        <p>
          O cabeçalho IP tem 6 bits para isso, o <strong>DSCP</strong>. O telefone, ou o primeiro roteador, marca o pacote:
        </p>
        <FactTable rows={PACKET_MARKS} />
        <h3>Uma marca não é uma promessa</h3>
        <p>
          Cada rede decide o que fazer com a marca, e muitas a apagam na entrada. Se qualquer um pudesse passar à frente, todos
          marcariam tudo. Por isso a prioridade costuma valer dentro de uma empresa ou de um provedor, não na internet toda.
        </p>
        <h3>A conta da espera</h3>
        <p>
          O tempo para sair é o tamanho em bits dividido pela taxa do enlace. A espera é a soma dos tempos de quem está à
          frente.
        </p>
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>A mesma chegada, duas ordens de saída</h3>
        <p>
          Dez pacotes de download chegam juntos no meio de uma ligação. O programa mede a maior espera da voz na fila única e
          com prioridade. No fim, o tempo que um pacote grande ocupa cada enlace:
        </p>
        <CodeBlock file="fila.py" code={queueExample} />
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <h3>Tempo para sair</h3>
        <FactTable rows={QUEUE_NUMBERS} />
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seções 7.3.1 e 7.5</li>
          <li>Forouzan, 4ª ed.: seções 24.5, 24.6 e 24.8</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc2474">RFC 2474</a>, o campo DSCP
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc3246">RFC 3246</a>, o tratamento de pouca espera (EF)
          </li>
        </ul>
      </>
    ),
  },
]
