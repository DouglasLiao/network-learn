import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import HeaderDiagram from "@/components/lesson/HeaderDiagram"
import type { Tab } from "@/components/lesson/Tabs"

import packetExample from "./examples/rtp.py"
import { LOSS_REPAIRS, RTP_HEADER, VOICE_FORMATS, VOICE_NUMBERS } from "./facts"

export const VOICE_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          Numa página, um atraso só incomoda. Numa conversa, som atrasado é som perdido: a hora de ouvi-lo já passou. Por isso
          a voz troca a garantia do TCP pela pressa do <strong>UDP</strong>.
        </p>
        <h3>Três inimigos</h3>
        <ul>
          <li>
            <strong>Demora:</strong> tempo da boca de um ao ouvido do outro.
          </li>
          <li>
            <strong>Variação (jitter):</strong> cada pacote demora um tanto diferente.
          </li>
          <li>
            <strong>Perda:</strong> alguns não chegam.
          </li>
        </ul>
        <h3>A espera de quem recebe</h3>
        <p>
          O telefone guarda cada pacote por um instante antes de tocar. Com espera curta, os atrasados perdem a vez. Com espera
          longa, a conversa fica arrastada. O ajuste certo fica no meio.
        </p>
        <h3>Por que não reenviar</h3>
        <p>
          Reenviar leva uma ida e volta a mais. Pior: o TCP entrega tudo em ordem, então os pacotes que já chegaram ficam presos
          atrás do que falta. Uma cópia no pacote seguinte resolve sem perguntar nada.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          A espera é fixa, quando os telefones reais a ajustam durante a conversa, como você verá em Destino. As perdas são
          espalhadas, e na internet costumam vir em sequência. No modo do TCP, cada reenvio leva sempre 180 ms a mais e dá certo de primeira. A nota
          resume só a fala ouvida e a demora.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>Cabeçalho do RTP</h3>
        <HeaderDiagram label="Campos do cabeçalho RTP" fields={RTP_HEADER} initial={6} />
        <h3>O que ele não faz</h3>
        <p>
          O RTP não reenvia, não garante prazo e não pede prioridade a ninguém. Ele dá as informações para que o programa se
          vire com o que chegar.
        </p>
        <h3>Consertar sem reenviar</h3>
        <FactTable rows={LOSS_REPAIRS} />
        <h3>RTCP, o relatório</h3>
        <p>
          De tempos em tempos, cada lado conta ao outro quanto perdeu e quanta variação mediu. Quem fala pode então escolher um
          formato mais leve.
        </p>
        <h3>Com cifra</h3>
        <p>
          O <strong>SRTP</strong> cifra o som e protege o pacote contra alterações. O cabeçalho continua legível.
        </p>
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>Um pacote de voz por dentro</h3>
        <p>
          O programa monta pacotes RTP e os lê de volta. Pelo salto no número, quem recebe sabe que um faltou; pela hora, sabe
          de quanto silêncio foi a falta. No fim, a conta do espaço que os cabeçalhos ocupam:
        </p>
        <CodeBlock file="rtp.py" code={packetExample} />
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <h3>Números da voz</h3>
        <FactTable rows={VOICE_NUMBERS} />
        <h3>Formatos</h3>
        <FactTable rows={VOICE_FORMATS} />
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seções 7.3 e 7.4</li>
          <li>Forouzan, 4ª ed.: seções 29.6 a 29.8</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc3550">RFC 3550</a>, o RTP e o RTCP
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc3711">RFC 3711</a>, o SRTP
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc6716">RFC 6716</a>, o Opus
          </li>
        </ul>
      </>
    ),
  },
]
