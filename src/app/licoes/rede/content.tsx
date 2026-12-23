import HeaderDiagram, { type HeaderField } from "@/components/lesson/HeaderDiagram";
import type { Tab } from "@/components/lesson/Tabs";

/** The fixed 20 bytes of the header. */
const IPV4_FIELDS: readonly HeaderField[] = [
  { name: "Versão", bits: 4, text: "Vale 4 no IPv4." },
  { name: "Tam.", bits: 4, text: "Tamanho do cabeçalho em palavras de 32 bits. Sem opções, vale 5 (20 bytes)." },
  { name: "Serviço", bits: 8, text: "Marca a prioridade do pacote e permite avisar sobre congestionamento (DSCP e ECN)." },
  { name: "Tamanho total", bits: 16, text: "Cabeçalho mais dados, em bytes. O máximo é 65.535." },
  { name: "Identificação", bits: 16, text: "Agrupa os fragmentos de um mesmo datagrama." },
  { name: "Flags", bits: 3, text: "Dizem se o datagrama pode ser fragmentado e se ainda há fragmentos depois deste." },
  { name: "Deslocamento", bits: 13, text: "Posição deste fragmento no datagrama original, em blocos de 8 bytes." },
  { name: "TTL", bits: 8, text: "Cada roteador subtrai 1. Ao chegar a zero, o pacote é descartado. Impede que ele circule para sempre." },
  { name: "Protocolo", bits: 8, text: "Quem recebe o conteúdo no destino: 6 é TCP, 17 é UDP, 1 é ICMP." },
  { name: "Checksum", bits: 16, text: "Protege só o cabeçalho. É recalculado a cada salto, porque o TTL muda. O IPv6 o eliminou." },
  { name: "Endereço de origem", bits: 32, text: "Quem enviou. Um NAT no caminho pode trocá-lo pelo endereço público da rede." },
  { name: "Endereço de destino", bits: 32, text: "Para onde vai. É com ele que cada roteador consulta sua tabela." },
];

const PYTHON_EXAMPLE = `from ipaddress import ip_address, ip_network

tabela = {
    ip_network("0.0.0.0/0"): "provedor",
    ip_network("10.0.0.0/8"): "matriz",
    ip_network("10.20.0.0/16"): "filial",
}

def proximo_salto(destino):
    ip = ip_address(destino)
    redes = [rede for rede in tabela if ip in rede]
    return tabela[max(redes, key=lambda r: r.prefixlen)]

print(proximo_salto("10.20.3.4"))  # filial
print(proximo_salto("10.99.0.1"))  # matriz
print(proximo_salto("8.8.8.8"))    # provedor`;

const SPECS = [
  ["Endereço IPv4", "32 bits"],
  ["Endereço IPv6", "128 bits"],
  ["Cabeçalho IPv4", "20 a 60 bytes"],
  ["Cabeçalho IPv6", "40 bytes, fixo"],
  ["OSPF", "Estado de enlace, usa Dijkstra"],
  ["RIP", "Vetor de distâncias, até 15 saltos"],
  ["BGP", "Entre provedores, segue políticas"],
];

export const NETWORK_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          A camada de rede leva um datagrama de um computador a outro, passando por roteadores que não se conhecem todos.
          São dois trabalhos diferentes.
        </p>
        <ul>
          <li>
            <strong>Repasse:</strong> olhar o destino, consultar a tabela e mandar para o vizinho certo. Acontece a cada
            pacote, em cada roteador.
          </li>
          <li>
            <strong>Roteamento:</strong> preencher essas tabelas. Acontece quando a rede muda.
          </li>
        </ul>
        <h3>De onde vem a rota</h3>
        <p>
          No roteamento por estado de enlace, cada roteador conta a todos os outros quanto custam seus enlaces. Com o mapa
          completo, cada um calcula sozinho os menores caminhos usando o algoritmo de Dijkstra.
        </p>
        <h3>O custo é uma escolha</h3>
        <p>
          Quem administra a rede define os custos. No OSPF, é comum dar custo menor aos enlaces mais rápidos. O caminho mais
          barato pode ter mais saltos.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          Aqui as tabelas mudam na hora. Numa rede real, a notícia da falha leva um tempo para se espalhar, e nesse
          intervalo pacotes podem se perder ou andar em círculos.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>Dijkstra em três passos</h3>
        <ol>
          <li>Comece na origem, com custo 0. Todo o resto está a uma distância infinita.</li>
          <li>Fixe o roteador mais próximo que ainda não foi fixado. A distância dele não muda mais.</li>
          <li>Veja se passar por ele barateia o caminho até os vizinhos. Repita até fixar todos.</li>
        </ol>
        <h3>O cabeçalho IPv4</h3>
        <p>Cada linha tem 32 bits. Escolha um campo para ver o que ele faz.</p>
        <HeaderDiagram label="Campos do cabeçalho IPv4" fields={IPV4_FIELDS} initial={7} />
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <p>
          Tabelas reais guardam blocos de endereços, não computadores. Quando mais de um bloco serve, vence o{" "}
          <strong>prefixo mais longo</strong>, o mais específico:
        </p>
        <pre tabIndex={0}>
          <code>{PYTHON_EXAMPLE}</code>
        </pre>
        <p>
          A rede <code>0.0.0.0/0</code> contém todos os endereços. É a rota padrão, usada quando nada mais específico serve.
        </p>
        <p>
          Para ver os roteadores até um site, use <code>traceroute</code> no Linux e no macOS, ou <code>tracert</code> no
          Windows. Eles enviam pacotes com TTL 1, 2, 3 e assim por diante, e anotam quem avisa o descarte.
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
          <li>Kurose e Ross, 6ª ed.: seções 4.4 a 4.6</li>
          <li>Forouzan, 4ª ed.: capítulos 19 a 22</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc791">RFC 791</a>, o IPv4
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc2328">RFC 2328</a>, o OSPF
          </li>
        </ul>
      </>
    ),
  },
];
