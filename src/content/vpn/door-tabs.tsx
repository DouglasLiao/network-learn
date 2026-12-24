import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"

import doorExample from "./examples/porta.py"
import { DOOR_CHECKS, DOOR_NUMBERS, DOOR_REACH } from "./facts"

export const DOOR_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          O túnel acaba no <strong>gateway</strong>. É ele que tira o embrulho, decide se o pacote de dentro pode entrar e o manda
          ao servidor.
        </p>
        <h3>Ter a chave não basta</h3>
        <p>
          Um parceiro legítimo pode mandar, bem cifrado, um pacote que não devia: com a origem de outra pessoa ou para um servidor
          que não é da conta dele. A cifra confere. O que denuncia é comparar os endereços de dentro com o que foi combinado.
        </p>
        <h3>O acordo</h3>
        <p>
          Cada <strong>associação de segurança</strong> tem um número, o SPI, as chaves e os endereços permitidos. Quem recebe usa
          o SPI para achar a linha certa.
        </p>
        <h3>Depois da porta</h3>
        <p>
          Do gateway ao servidor, o pacote vai sem VPN. Quem tem acesso a esse trecho lê tudo que não estiver cifrado por outro
          meio. O HTTPS cobre o caminho inteiro.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          O número e a integridade são conferidos sozinhos, porque a lição Segurança trata deles. O acordo tem só endereços, e os
          reais podem ter também portas e protocolos. O colega está num ponto por onde o pacote passa; numa rede com switch, ele
          precisaria de acesso a esse ponto.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>Do embrulho à entrega</h3>
        <FactTable rows={DOOR_CHECKS} />
        <p>
          O quarto passo só é possível depois de decifrar. Antes disso, o gateway nem sabe de quem é o pacote de dentro.
        </p>
        <h3>De onde vem o acordo</h3>
        <p>
          O <strong>IKE</strong> combina os endereços junto com as chaves. Cada lado propõe os que quer usar, e o outro pode
          aceitar só uma parte.
        </p>
        <h3>Até onde cada um protege</h3>
        <FactTable rows={DOOR_REACH} />
        <h3>E a resposta?</h3>
        <p>
          O servidor responde ao endereço de dentro. O pacote passa pelo gateway, que acha a associação do outro sentido e faz um
          embrulho novo.
        </p>
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>A conferência que falta</h3>
        <p>
          O programa recebe pacotes já decifrados e compara os endereços com o acordo de cada SPI. Os dois do meio vêm de
          parceiros legítimos, e mesmo assim não entram:
        </p>
        <CodeBlock file="porta.py" code={doorExample} />
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <h3>Números do acordo</h3>
        <FactTable rows={DOOR_NUMBERS} />
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seções 8.6, 8.7.3 e 8.7.4</li>
          <li>Forouzan, 4ª ed.: seção 32.1</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc4301">RFC 4301</a>, a arquitetura do IPsec, com a chegada na seção 5.2
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc7296">RFC 7296</a>, o IKEv2, com os endereços na seção 2.9
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc9110">RFC 9110</a>, o HTTP e o HTTPS
          </li>
        </ul>
      </>
    ),
  },
]
