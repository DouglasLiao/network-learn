import type { Tab } from "@/components/lesson/Tabs"

const NEXT_STEPS = [
  ["Tipo, na Ethernet", "0x0800 entrega ao IPv4"],
  ["Protocolo, no IP", "6 entrega ao TCP, 17 ao UDP"],
  ["Porta, no TCP", "80 entrega ao servidor web"],
  ["Host, no HTTP", "Escolhe o site dentro do servidor"],
]

const CHECKS = [
  ["FCS", "Quadro inteiro", "Refeito a cada enlace"],
  ["Checksum do IP", "Só o cabeçalho IP", "Refeito a cada roteador"],
  ["Checksum do TCP", "Cabeçalho, dados e endereços", "Vai de ponta a ponta"],
]

const PYTHON_EXAMPLE = `def checksum(dados):
    soma = 0
    for i in range(0, len(dados), 2):
        soma += (dados[i] << 8) | dados[i + 1]
    while soma > 0xFFFF:
        soma = (soma & 0xFFFF) + (soma >> 16)
    return ~soma & 0xFFFF

cabecalho = bytes.fromhex(
    "4500 0073 0000 4000 4011 0000"
    "c0a8 0001 c0a8 00c7"
)
valor = checksum(cabecalho)
print(hex(valor))  # 0xb861

pronto = cabecalho[:10] + valor.to_bytes(2, "big") + cabecalho[12:]
print(checksum(pronto))  # 0, está íntegro`

const COMMANDS_EXAMPLE = `sudo tcpdump -X port 80   # bytes de cada pacote
sudo ss -ltnp             # portas abertas e programas`

const SPECS = [
  ["Ethernet", "14 bytes na frente e 4 no fim"],
  ["IPv4 sem opções", "20 bytes"],
  ["TCP sem opções", "20 bytes"],
  ["Total por pacote", "58 bytes de cabeçalhos"],
  ["Maior dado por pacote", "1460 bytes, com MTU de 1500"],
  ["Aproveitamento", "96% num pacote cheio"],
]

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
        <table>
          <tbody>
            {NEXT_STEPS.map(([field, text]) => (
              <tr key={field}>
                <th scope="row">{field}</th>
                <td>{text}</td>
              </tr>
            ))}
          </tbody>
        </table>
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
        <pre tabIndex={0}>
          <code>{PYTHON_EXAMPLE}</code>
        </pre>
        <h3>Na sua máquina</h3>
        <pre tabIndex={0}>
          <code>{COMMANDS_EXAMPLE}</code>
        </pre>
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
