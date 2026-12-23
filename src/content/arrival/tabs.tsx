import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"

import commandsExample from "./examples/comandos.sh"
import pythonExample from "./examples/checksum_ipv4.py"
import { CHECKS, NEXT_STEPS, SPECS } from "./facts"

export const ARRIVAL_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          No destino, o caminho se inverte. Cada camada confere o cabeçalho que é dela, retira e entrega o resto para a de
          cima. Nenhuma precisa entender o que as outras escreveram.
        </p>
        <h3>Como cada camada sabe a quem entregar</h3>
        <p>Todo cabeçalho tem um campo que aponta para o próximo passo:</p>
        <FactTable rows={NEXT_STEPS} />
        <h3>Recusar também é uma resposta</h3>
        <p>
          As camadas de baixo costumam descartar em silêncio, e quem resolve é o TCP do outro lado, ao reenviar. As de cima
          avisam: o TCP com um RST, o HTTP com um código como 404 ou 400.
        </p>
        <p>
          Isso ajuda a achar problemas reais. Se a conexão é recusada na hora, a máquina existe, mas a porta está fechada. Se
          nada responde, o pacote se perdeu ou um firewall o descartou.
        </p>
        <h3>E a volta</h3>
        <p>
          A resposta percorre tudo de novo, no sentido contrário: ganha cabeçalhos, vira sinal, atravessa a rede e é
          desembrulhada no seu computador. Uma página comum repete isso centenas de vezes.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          O pedido cabe em um só pacote e chega sem TLS. Os bytes, porém, são de verdade: os cabeçalhos seguem o formato
          real, e o FCS e os checksums são calculados sobre eles.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>Três conferências, três alcances</h3>
        <table>
          <tbody>
            {CHECKS.map(([name, covers, scope]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>
                  {covers}. {scope}.
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          Parece repetição, mas cada uma pega um erro diferente. O FCS protege o cabo. Se um roteador estraga os dados na
          memória, ele calcula um FCS novo sobre o erro, e só o checksum do TCP percebe.
        </p>
        <p>
          Essa é a ideia do <strong>argumento fim a fim</strong>: só as pontas podem garantir que tudo chegou certo. O que o
          meio do caminho faz é ganhar desempenho.
        </p>
        <h3>O checksum da Internet</h3>
        <ol>
          <li>Some o conteúdo em blocos de 16 bits, com o campo do checksum valendo zero.</li>
          <li>O que passar de 16 bits volta e é somado de novo.</li>
          <li>Inverta todos os bits do resultado.</li>
        </ol>
        <p>
          Quem recebe soma tudo, com o checksum incluído. Se nada mudou, o resultado final é zero. A conta é rápida e mais
          fraca que um CRC: trocar dois blocos de lugar, por exemplo, não muda a soma.
        </p>
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <p>O checksum de um cabeçalho IPv4, calculado e depois conferido:</p>
        <CodeBlock code={pythonExample} />
        <h3>Na sua máquina</h3>
        <CodeBlock code={commandsExample} />
        <p>
          O Wireshark mostra a mesma informação com uma interface parecida com a desta lição: cada camada pode ser aberta, e
          os bytes dela ficam em destaque.
        </p>
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <FactTable rows={SPECS} />
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seções 1.5 e 3.3</li>
          <li>Forouzan, 4ª ed.: capítulos 2 e 10</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc1071">RFC 1071</a>, o checksum da Internet
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc1122">RFC 1122</a>, o que um computador deve fazer com cada pacote
          </li>
        </ul>
      </>
    ),
  },
]
