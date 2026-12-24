import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"

import commandsExample from "./examples/comandos.sh"
import crcExample from "./examples/crc_do_quadro.py"
import backoffExample from "./examples/recuo_exponencial.py"
import { CSMA_CD, FRAME_PARTS, SPECS } from "./facts"

export const LINK_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          A camada de enlace leva dados entre dois vizinhos: do seu computador ao roteador, de um roteador ao seguinte. A
          cada salto, o datagrama sai de um quadro e entra em outro, com novos endereços MAC.
        </p>
        <h3>Como o switch aprende</h3>
        <p>Ninguém preenche a tabela dele. Para cada quadro que chega inteiro, o switch faz duas coisas:</p>
        <ul>
          <li>
            <strong>Anota a origem:</strong> se o quadro de A entrou pela porta 1, A está na porta 1.
          </li>
          <li>
            <strong>Procura o destino:</strong> se está na tabela, usa só aquela porta. Se não está, envia por todas as
            outras.
          </li>
        </ul>
        <p>Quem recebe um quadro que não é seu apenas o ignora.</p>
        <h3>Por que dois endereços</h3>
        <p>
          O IP diz em que rede o computador está, e muda quando ele muda de rede. O MAC identifica a placa e só tem uso
          dentro da rede local. O IP de destino vale até o fim da viagem; o MAC de destino vale até o próximo vizinho.
        </p>
        <h3>Quando o meio é compartilhado</h3>
        <p>
          Com switch, cada computador tem seu próprio cabo, e não há colisões. Na Ethernet antiga, todos dividiam um cabo só.
          Dois sinais juntos se estragam, e escutar antes não basta: o sinal do outro pode ainda estar a caminho.
        </p>
        <p>
          A saída era o CSMA/CD: perceber a colisão, parar, avisar e tentar de novo depois de um tempo sorteado. No Wi-Fi, o
          aparelho não consegue ouvir uma colisão enquanto transmite. Por isso ele sorteia a espera antes de falar (CSMA/CA).
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          O quadro daqui tem 8 bits de dados e 4 de CRC, e o ruído só atinge o primeiro cabo. Numa rede real, o computador
          de destino também confere o CRC, e o switch esquece endereços que ficam muito tempo sem aparecer. No cabo
          compartilhado, o sinal anda devagar para dar tempo de ver, mas as proporções são as da norma.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>O quadro Ethernet</h3>
        <table>
          <tbody>
            {FRAME_PARTS.map(([name, size, text]) => (
              <tr key={name}>
                <th scope="row">
                  <strong className="block text-ink">{name}</strong>
                  <span className="whitespace-nowrap">{size}</span>
                </th>
                <td>{text}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h3>CRC em três passos</h3>
        <ol>
          <li>Os dois lados combinam um gerador. Aqui ele é 10011.</li>
          <li>Quem envia acrescenta bits aos dados até que a divisão pelo gerador dê resto zero.</li>
          <li>Quem recebe refaz a divisão. Se sobrar resto, algum bit mudou no caminho.</li>
        </ol>
        <p>
          A conta não tem &ldquo;vai um&rdquo;: subtrair é fazer XOR, o que é simples de montar em hardware. Um erro só escapa
          quando os bits trocados formam um múltiplo do gerador.
        </p>
        <p>O CRC detecta, mas não corrige. Na Ethernet, o quadro ruim some em silêncio. Quem reenvia, se for o caso, é uma camada de cima, como o TCP.</p>
        <h3>CSMA/CD em cinco passos</h3>
        <ol>
          <li>Escute. Se o cabo está ocupado, espere ficar livre.</li>
          <li>Envie e continue escutando.</li>
          <li>Se ouvir outro sinal, pare e envie um reforço de 32 bits, para que todos percebam a colisão.</li>
          <li>Na colisão de número n, sorteie de 0 a 2ⁿ − 1 e espere esse tanto de unidades.</li>
          <li>Volte ao começo. Após 16 tentativas, desista.</li>
        </ol>
        <p>
          O sorteio dobra porque muitas colisões seguidas indicam muita gente querendo falar. É também por isso que um quadro
          tem no mínimo 64 bytes: ele precisa durar uma ida e volta no cabo, ou o remetente terminaria sem saber da colisão.
        </p>
        <h3>ARP: do IP ao MAC</h3>
        <ol>
          <li>O computador pergunta a todos, em broadcast: quem tem este IP?</li>
          <li>O dono do endereço responde só a quem perguntou, com o seu MAC.</li>
          <li>A resposta fica guardada por um tempo, para não perguntar a cada pacote.</li>
        </ol>
        <p>Se o destino está em outra rede, a pergunta é pelo MAC do roteador. O IPv6 usa o NDP no lugar do ARP.</p>
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>Uma colisão e seus recuos</h3>
        <p>
          A e D começam juntos. Os dois ouvem o choque, enviam o sinal de reforço e sorteiam. Se tirarem o mesmo número,
          colidem outra vez, agora com o dobro de opções:
        </p>
        <CodeBlock file="recuo_exponencial.py" code={backoffExample} />
        <h3>O CRC em Python</h3>
        <p>
          O módulo <code>zlib</code> do Python calcula o mesmo CRC-32 da Ethernet. Um bit trocado basta para o valor mudar:
        </p>
        <CodeBlock file="crc_do_quadro.py" code={crcExample} />
        <p>
          O CRC protege contra ruído, não contra ataques. Quem altera o quadro de propósito pode recalcular o CRC. Para isso
          existem os códigos de autenticação, como os usados no TLS.
        </p>
        <h3>Na sua máquina</h3>
        <CodeBlock file="comandos.sh" code={commandsExample} />
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <FactTable rows={SPECS} />
        <h3>CSMA/CD a 10 Mb/s</h3>
        <FactTable rows={CSMA_CD} />
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seções 5.2 a 5.4 e 6.3</li>
          <li>Forouzan, 4ª ed.: capítulos 10 a 15, e o 21 para o ARP</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc826">RFC 826</a>, o ARP
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc894">RFC 894</a>, o IP sobre Ethernet
          </li>
          <li>IEEE 802.3, a norma da Ethernet</li>
        </ul>
      </>
    ),
  },
]
