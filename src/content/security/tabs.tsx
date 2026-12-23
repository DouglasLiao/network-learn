import type { Tab } from "@/components/lesson/Tabs"

const FIREWALL_KINDS = [
  ["Filtro de pacotes", "Olha cada pacote sozinho: endereços, portas e protocolo."],
  ["Com estado", "Também lembra as conexões abertas, e reconhece o que é resposta."],
  ["De aplicação", "Abre o conteúdo e entende o protocolo. É mais lento e, com TLS, precisa ter a chave."],
]

const PYTHON_EXAMPLE = `import socket
import ssl

nome = "www.python.org"
contexto = ssl.create_default_context()

with socket.create_connection((nome, 443)) as s:
    with contexto.wrap_socket(s, server_hostname=nome) as tls:
        print(tls.version())      # TLSv1.3
        print(tls.cipher()[0])    # TLS_AES_128_GCM_SHA256
        print(tls.getpeercert()["notAfter"])  # validade`

const RULES_EXAMPLE = `ufw default deny incoming
ufw allow 443/tcp
ufw allow from 198.51.100.7 to any port 22 proto tcp
ufw enable`

const SPECS = [
  ["TLS atual", "Versão 1.3, de 2018"],
  ["Abertura do TLS 1.3", "1 ida e volta antes dos dados"],
  ["Cifras do TLS 1.3", "AES-GCM, AES-CCM e ChaCha20-Poly1305"],
  ["Chave do AES", "128, 192 ou 256 bits"],
  ["SHA-256", "Resumo de 256 bits"],
  ["Portas comuns", "22 SSH, 80 HTTP, 443 HTTPS"],
]

export const SECURITY_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          São duas proteções diferentes. O firewall decide <strong>o que entra e sai</strong> de uma rede. A criptografia
          protege <strong>o que já está viajando</strong> por redes que não são suas.
        </p>
        <h3>Como o firewall decide</h3>
        <ul>
          <li>As regras são lidas de cima para baixo, e a primeira que servir decide.</li>
          <li>O que nenhuma regra citar é bloqueado. Assim, um esquecimento barra em vez de abrir.</li>
          <li>Cada regra deve liberar só o necessário: quem, para onde e em qual porta.</li>
        </ul>
        <h3>O problema das respostas</h3>
        <p>
          Quando um funcionário abre um site, a resposta chega de fora. Uma regra que libere tudo o que vem de fora para ele
          também libera os ataques. Um firewall com estado resolve isso: anota a conexão que saiu e aceita só a resposta
          dela.
        </p>
        <h3>O que o HTTPS garante</h3>
        <ul>
          <li>
            <strong>Sigilo:</strong> quem está no caminho não lê o conteúdo.
          </li>
          <li>
            <strong>Integridade:</strong> uma alteração no caminho é percebida.
          </li>
          <li>
            <strong>Autenticidade:</strong> o certificado prova que o servidor é dono daquele nome.
          </li>
        </ul>
        <p>
          Ele não esconde os endereços, os tamanhos e, em geral, nem o nome do site. E um site falso também pode ter HTTPS: o
          cadeado diz com quem você fala, não se essa pessoa é honesta.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          O espião controla um roteador do caminho. Cada conversa aparece como um só pacote, e as respostas do servidor da
          empresa não são mostradas. As cores separam ataque de tráfego legítimo para você; o firewall não tem essa
          informação.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>Dois tipos de chave</h3>
        <ul>
          <li>
            <strong>Simétrica:</strong> a mesma chave cifra e decifra. É rápida, mas os dois lados precisam combiná-la antes.
          </li>
          <li>
            <strong>Pública e privada:</strong> um par em que uma chave confere o que a outra fez. É lenta, mas dispensa um
            segredo combinado.
          </li>
        </ul>
        <p>O TLS usa as duas: o segundo tipo para começar a conversa, o primeiro para os dados.</p>
        <h3>A abertura do TLS 1.3</h3>
        <ol>
          <li>O cliente envia as cifras que aceita e a sua parte de um cálculo de chave.</li>
          <li>O servidor responde com a parte dele. Os dois chegam à mesma chave, que nunca passa pela rede.</li>
          <li>O servidor envia o certificado e uma assinatura, já cifrados.</li>
          <li>O cliente confere se o certificado vale para aquele nome e foi assinado por uma autoridade em que ele confia.</li>
        </ol>
        <p>Esse cálculo é o Diffie-Hellman. Um espião vê as duas partes trocadas e, mesmo assim, não consegue obter a chave.</p>
        <h3>Tipos de firewall</h3>
        <table>
          <tbody>
            {FIREWALL_KINDS.map(([name, text]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>{text}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <p>Uma conexão TLS em Python, com a versão, a cifra e a validade do certificado:</p>
        <pre tabIndex={0}>
          <code>{PYTHON_EXAMPLE}</code>
        </pre>
        <p>
          O contexto padrão confere o certificado e o nome, e recusa a conexão se algo estiver errado. Desligar essa
          verificação para fazer um erro sumir devolve ao espião a chance de se passar pelo servidor.
        </p>
        <h3>Regras num servidor Linux</h3>
        <p>A mesma política do simulador, para o servidor, com o ufw:</p>
        <pre tabIndex={0}>
          <code>{RULES_EXAMPLE}</code>
        </pre>
        <p>O ufw já lembra conexões, então as respostas do que o servidor pede para fora entram sem regra própria.</p>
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
          <li>Kurose e Ross, 6ª ed.: capítulo 8</li>
          <li>Forouzan, 4ª ed.: capítulos 30 a 32</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc8446">RFC 8446</a>, o TLS 1.3
          </li>
        </ul>
      </>
    ),
  },
]
