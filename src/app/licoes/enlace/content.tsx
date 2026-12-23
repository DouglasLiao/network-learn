import type { Tab } from "@/components/lesson/Tabs";

const FRAME_PARTS = [
  ["Destino", "6 bytes", "MAC de quem deve ficar com o quadro. Vem primeiro para o switch decidir cedo."],
  ["Origem", "6 bytes", "MAC de quem enviou. É com ele que o switch aprende."],
  ["Tipo", "2 bytes", "O que vem dentro: 0x0800 é IPv4, 0x86DD é IPv6, 0x0806 é ARP."],
  ["Dados", "46 a 1500 bytes", "O datagrama. Se for curto demais, recebe um enchimento até 46 bytes."],
  ["FCS", "4 bytes", "O CRC-32 calculado sobre todos os campos anteriores."],
];

const PYTHON_EXAMPLE = `from zlib import crc32

enviado = b"GET / HTTP/1.1"
fcs = crc32(enviado)

recebido = bytearray(enviado)
recebido[4] ^= 0b00000001  # troca um bit

print(crc32(enviado) == fcs)   # True
print(crc32(recebido) == fcs)  # False
print(recebido.decode())       # GET . HTTP/1.1`;

const COMMANDS_EXAMPLE = `ip neigh          # Linux: vizinhos e seus MACs
arp -a            # Windows e macOS
bridge fdb show   # tabela de um switch Linux`;

const SPECS = [
  ["Endereço MAC", "48 bits, em hexadecimal"],
  ["Broadcast", "FF:FF:FF:FF:FF:FF"],
  ["Quadro Ethernet", "64 a 1518 bytes"],
  ["MTU", "1500 bytes de dados"],
  ["CRC da Ethernet", "32 bits"],
  ["Tabela do switch", "Costuma esquecer em 300 s"],
];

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
          Com switch, cada computador tem seu próprio cabo. No Wi-Fi, todos dividem o mesmo ar, e duas transmissões juntas
          se estragam. Por isso cada aparelho escuta antes de falar e espera um tempo sorteado (CSMA/CA). A Ethernet antiga,
          de cabo compartilhado, detectava a colisão e tentava de novo (CSMA/CD).
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          O quadro daqui tem 8 bits de dados e 4 de CRC, e o ruído só atinge o primeiro cabo. Numa rede real, o computador
          de destino também confere o CRC, e o switch esquece endereços que ficam muito tempo sem aparecer.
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
        <p>O CRC detecta, mas não corrige. Na Ethernet, o quadro ruim some em silêncio, e quem reenvia é o TCP.</p>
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
        <p>
          O módulo <code>zlib</code> do Python calcula o mesmo CRC-32 da Ethernet. Um bit trocado basta para o valor mudar:
        </p>
        <pre tabIndex={0}>
          <code>{PYTHON_EXAMPLE}</code>
        </pre>
        <p>
          O CRC protege contra ruído, não contra ataques. Quem altera o quadro de propósito pode recalcular o CRC. Para isso
          existem os códigos de autenticação, como os usados no TLS.
        </p>
        <h3>Na sua máquina</h3>
        <pre tabIndex={0}>
          <code>{COMMANDS_EXAMPLE}</code>
        </pre>
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <table>
          <tbody>
            {SPECS.map(([name, value]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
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
        </ul>
      </>
    ),
  },
];
