import HeaderDiagram, { type HeaderField } from "@/components/lesson/HeaderDiagram";
import type { Tab } from "@/components/lesson/Tabs";

/** The fixed 20 bytes of the header. */
const TCP_FIELDS: readonly HeaderField[] = [
  { name: "Porta de origem", bits: 16, text: "Identifica o programa que enviou. No cliente, costuma ser uma porta temporária escolhida pelo sistema." },
  { name: "Porta de destino", bits: 16, text: "Identifica o programa que deve receber. HTTPS usa a 443 por padrão." },
  { name: "Número de sequência", bits: 32, text: "Posição do primeiro byte deste segmento no fluxo. O TCP conta bytes; o simulador conta segmentos para simplificar." },
  { name: "Número de confirmação", bits: 32, text: "Próximo byte que o destinatário espera. Confirma, de uma vez, tudo o que veio antes." },
  { name: "Tam.", bits: 4, text: "Tamanho do cabeçalho em palavras de 32 bits. Vai de 5 (20 bytes) a 15 (60 bytes)." },
  { name: "Res.", bits: 4, text: "Bits reservados para uso futuro." },
  { name: "Flags", bits: 8, text: "Sinais de controle. SYN abre a conexão, ACK indica que a confirmação vale, FIN encerra e RST aborta." },
  { name: "Janela", bits: 16, text: "Quanto o destinatário ainda consegue guardar. É o controle de fluxo: a janela do destinatário no simulador." },
  { name: "Checksum", bits: 16, text: "Soma de verificação do cabeçalho, dos dados e de parte do cabeçalho IP. Detecta corrupção." },
  { name: "Ponteiro urgente", bits: 16, text: "Só vale com a flag URG. Quase não é usado hoje." },
];

const PYTHON_EXAMPLE = `import socket

pedido = (
    b"GET / HTTP/1.1\\r\\n"
    b"Host: example.com\\r\\n"
    b"Connection: close\\r\\n\\r\\n"
)

with socket.create_connection(("example.com", 80)) as s:
    s.sendall(pedido)
    resposta = b""
    while parte := s.recv(4096):
        resposta += parte

print(resposta.split(b"\\r\\n")[0].decode())`;

const SPECS = [
  ["Cabeçalho", "20 a 60 bytes"],
  ["Portas", "16 bits (0 a 65535)"],
  ["Número de sequência", "32 bits, conta bytes"],
  ["Abertura", "3 mensagens: SYN, SYN-ACK, ACK"],
  ["Retransmissão rápida", "3 ACKs duplicados"],
  ["Protocolo no IP", "6 (o UDP é 17)"],
  ["Cabeçalho do UDP", "8 bytes, sem janela nem confirmação"],
];

export const TRANSPORT_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          O IP não garante nada: pacotes podem sumir, repetir ou chegar fora de ordem. O TCP constrói uma entrega confiável
          em cima disso, usando números de sequência, confirmações (ACKs) e reenvios.
        </p>
        <h3>Duas janelas, dois motivos</h3>
        <p>
          O remetente mantém vários segmentos em trânsito sem esperar cada ACK. A quantidade é a menor entre duas janelas:
        </p>
        <ul>
          <li>
            <strong>Janela do destinatário:</strong> evita afogar quem recebe. É o controle de fluxo.
          </li>
          <li>
            <strong>Janela de congestionamento:</strong> evita afogar a rede. O remetente a estima sozinho, testando.
          </li>
        </ul>
        <h3>Como ele percebe uma perda</h3>
        <ul>
          <li>
            <strong>Três ACKs duplicados:</strong> algo se perdeu, mas os segmentos seguintes chegam. A janela cai pela
            metade.
          </li>
          <li>
            <strong>Timeout:</strong> nada volta. O sinal é mais grave, e a janela recomeça em 1.
          </li>
        </ul>
        <p>
          O simulador segue o TCP Reno, a versão clássica dos livros. Sistemas atuais costumam usar sucessores, como o CUBIC,
          padrão no Linux.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>Abertura em três passos</h3>
        <ol>
          <li>
            <strong>SYN:</strong> o cliente propõe seu número de sequência inicial.
          </li>
          <li>
            <strong>SYN-ACK:</strong> o servidor confirma e propõe o dele.
          </li>
          <li>
            <strong>ACK:</strong> o cliente confirma. Os dados já podem seguir.
          </li>
        </ol>
        <h3>O cabeçalho</h3>
        <p>Cada linha tem 32 bits. Escolha um campo para ver o que ele faz.</p>
        <HeaderDiagram label="Campos do cabeçalho TCP" fields={TCP_FIELDS} initial={2} />
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <p>Um pedido HTTP sobre um socket TCP, em Python:</p>
        <pre tabIndex={0}>
          <code>{PYTHON_EXAMPLE}</code>
        </pre>
        <p>
          O laço existe porque o TCP entrega um <strong>fluxo de bytes</strong>, não mensagens. Um <code>recv</code> pode
          trazer só um pedaço da resposta.
        </p>
        <p>
          Sequência, ACKs, reenvios e janelas ficam por conta do sistema operacional. No Linux, o comando{" "}
          <code>ss -ti</code> mostra o <code>cwnd</code> de cada conexão aberta.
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
          <li>Kurose e Ross, 6ª ed.: seções 3.5 a 3.7</li>
          <li>Forouzan, 4ª ed.: capítulos 23 e 24</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc9293">RFC 9293</a>, o TCP
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc5681">RFC 5681</a>, controle de congestionamento
          </li>
        </ul>
      </>
    ),
  },
];
