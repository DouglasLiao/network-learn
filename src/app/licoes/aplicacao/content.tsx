import type { Tab } from "@/components/lesson/Tabs";

const STATUS_CLASSES = [
  ["2xx", "Deu certo. O 200 traz o conteúdo pedido."],
  ["3xx", "Falta um passo. O 301 indica outro endereço; o 304 manda usar a cópia guardada."],
  ["4xx", "O pedido tem um problema. O 404 diz que o recurso não existe."],
  ["5xx", "O servidor falhou ao atender um pedido válido."],
];

const RECORD_TYPES = [
  ["A", "Endereço IPv4 do nome"],
  ["AAAA", "Endereço IPv6 do nome"],
  ["NS", "Servidores que cuidam da zona"],
  ["CNAME", "Apelido que aponta para outro nome"],
  ["MX", "Servidores que recebem o e-mail do domínio"],
];

const PYTHON_EXAMPLE = `from http.client import HTTPConnection

def pedir(cabecalhos={}):
    conexao = HTTPConnection("example.com")
    conexao.request("GET", "/", headers=cabecalhos)
    resposta = conexao.getresponse()
    return resposta, resposta.read()

primeira, pagina = pedir()
data = primeira.getheader("Last-Modified")
print(primeira.status, len(pagina) > 0)  # 200 True

segunda, vazio = pedir({"If-Modified-Since": data})
print(segunda.status, len(vazio))        # 304 0`;

const COMMANDS_EXAMPLE = `nslookup example.com     # pergunta ao resolvedor
dig +trace example.com   # segue desde a raiz
curl -v http://example.com`;

const SPECS = [
  ["DNS", "Porta 53, em geral sobre UDP"],
  ["HTTP", "Porta 80"],
  ["HTTPS", "Porta 443"],
  ["Servidores raiz", "13 nomes, de A a M, com centenas de máquinas"],
  ["Nome completo", "Até 253 caracteres"],
  ["HTTP/2", "Vários pedidos juntos numa conexão TCP"],
  ["HTTP/3", "Usa QUIC, sobre UDP"],
];

export const APPLICATION_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          A camada de aplicação é onde os programas conversam. Abrir uma página usa dois protocolos dela: o DNS descobre o
          endereço do servidor e o HTTP pede o conteúdo.
        </p>
        <h3>Uma pergunta, vários servidores</h3>
        <p>Nenhum servidor conhece todos os nomes. Cada um sabe indicar quem está mais perto da resposta:</p>
        <ul>
          <li>
            <strong>Raiz:</strong> sabe quem cuida de <code>.com</code>, <code>.org</code> e dos outros domínios de topo.
          </li>
          <li>
            <strong>Domínio de topo:</strong> sabe quem cuida de <code>example.com</code>.
          </li>
          <li>
            <strong>Autoritativo:</strong> tem o endereço de <code>www.example.com</code>.
          </li>
        </ul>
        <p>Seu computador pergunta só ao resolvedor, que faz esse percurso por ele.</p>
        <h3>Guardar para não perguntar de novo</h3>
        <p>
          Toda resposta do DNS traz um prazo de validade, o TTL. Até ele vencer, o resolvedor responde de memória. Por isso
          a troca de um endereço demora a ser percebida por todos.
        </p>
        <p>
          O navegador também guarda cópias das páginas. Quando não sabe se uma cópia ainda vale, ele pergunta. Se nada
          mudou, o servidor responde 304, sem enviar o conteúdo.
        </p>
        <h3>O HTTP não tem memória</h3>
        <p>
          Para o servidor, cada pedido é independente. Os sites reconhecem você com cookies: um valor que o servidor manda
          uma vez e o navegador devolve em todo pedido.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          Os tempos são inventados, mas plausíveis. Aqui a conexão fecha a cada visita e não há criptografia; na prática o
          navegador reaproveita conexões e quase tudo passa por HTTPS. O navegador e o sistema também guardam respostas do
          DNS por conta própria.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>O pedido HTTP</h3>
        <ol>
          <li>A primeira linha traz o método, o caminho e a versão.</li>
          <li>Depois vêm os cabeçalhos, um por linha. Só o Host é obrigatório no HTTP/1.1.</li>
          <li>Uma linha vazia encerra os cabeçalhos. O corpo, quando existe, vem depois dela.</li>
        </ol>
        <p>
          O Host existe porque vários sites podem dividir o mesmo IP. No simulador, os três nomes levam à mesma máquina.
        </p>
        <h3>O código da resposta</h3>
        <table>
          <tbody>
            {STATUS_CLASSES.map(([code, text]) => (
              <tr key={code}>
                <th scope="row">{code}</th>
                <td>{text}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h3>Os registros do DNS</h3>
        <table>
          <tbody>
            {RECORD_TYPES.map(([type, text]) => (
              <tr key={type}>
                <th scope="row">{type}</th>
                <td>{text}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h3>Dois jeitos de perguntar</h3>
        <p>
          Seu computador faz uma consulta <strong>recursiva</strong>: quer a resposta pronta. O resolvedor faz consultas{" "}
          <strong>iterativas</strong>: aceita uma indicação e segue para o próximo servidor.
        </p>
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <p>
          O mesmo pedido condicional da simulação, num servidor de verdade. Aqui a comparação é feita pela data da página,
          e não por uma etiqueta (ETag):
        </p>
        <pre tabIndex={0}>
          <code>{PYTHON_EXAMPLE}</code>
        </pre>
        <p>Na segunda vez, o servidor manda só os cabeçalhos.</p>
        <h3>Na sua máquina</h3>
        <pre tabIndex={0}>
          <code>{COMMANDS_EXAMPLE}</code>
        </pre>
        <p>
          O <code>dig</code> costuma vir em sistemas Unix ou no pacote do BIND. Nas ferramentas do navegador, a aba Rede
          mostra o tempo de DNS, conexão e espera de cada pedido.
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
          <li>Kurose e Ross, 6ª ed.: seções 2.1, 2.2 e 2.5</li>
          <li>Forouzan, 4ª ed.: capítulos 25 e 27</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc1034">RFC 1034</a>, o DNS
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc9110">RFC 9110</a>, o HTTP
          </li>
        </ul>
      </>
    ),
  },
];
