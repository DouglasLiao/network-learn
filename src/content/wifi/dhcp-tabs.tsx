import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"

import commandsExample from "./examples/dhcp.sh"
import networkExample from "./examples/minha_rede.py"
import { DHCP_FIELDS, DHCP_OPTIONS, LEASE_MOMENTS, SPECIAL_ADDRESSES } from "./facts"

export const DHCP_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          Para falar na internet, um computador precisa de quatro coisas: um endereço, a máscara da rede, a saída e um
          servidor DNS. O <strong>DHCP</strong> entrega todas, sem ninguém digitar nada.
        </p>
        <h3>Quatro mensagens</h3>
        <ol>
          <li>
            <strong>Descoberta:</strong> o aparelho pergunta quem distribui endereços.
          </li>
          <li>
            <strong>Oferta:</strong> o servidor sugere um, com prazo.
          </li>
          <li>
            <strong>Pedido:</strong> o aparelho diz qual oferta aceita.
          </li>
          <li>
            <strong>Confirmação:</strong> o servidor anota o empréstimo.
          </li>
        </ol>
        <h3>Por que falar com todos</h3>
        <p>
          O aparelho não sabe o endereço do servidor nem tem o próprio. Só resta a <strong>difusão</strong>: destino
          255.255.255.255, origem 0.0.0.0. O pedido também vai para todos, porque pode haver mais de um servidor. Assim os
          recusados ficam sabendo e liberam o que ofereceram.
        </p>
        <h3>Emprestado, não dado</h3>
        <p>
          Aparelhos somem sem se despedir. Se o endereço fosse para sempre, a rede ficaria sem nenhum. Com prazo, quem fica
          renova, e o de quem saiu volta para a fila.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          O prazo é de uma hora, e só há um servidor. No ar, a difusão vai primeiro ao roteador, que a repete para os outros.
          Um aparelho sem endereço tentaria de novo sozinho, a cada poucos minutos.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>O que vai na mensagem</h3>
        <FactTable rows={DHCP_FIELDS} />
        <p>
          O DHCP usa UDP. O TCP precisaria de um endereço de cada lado para abrir a conexão, e é justamente o que falta.
        </p>
        <h3>A vida de um empréstimo</h3>
        <FactTable rows={LEASE_MOMENTS} />
        <h3>Quem volta pula etapas</h3>
        <p>
          O aparelho lembra o último endereço. Ao voltar, vai direto ao Pedido. Se o empréstimo ainda vale, o servidor
          confirma. Se não, ele recusa, e tudo recomeça pela Descoberta.
        </p>
        <h3>A difusão não atravessa roteadores</h3>
        <p>
          Numa empresa com muitas redes, não é preciso um servidor em cada uma. Um roteador pode levar as mensagens até o
          servidor central e trazer as respostas.
        </p>
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>O que o seu computador recebeu</h3>
        <CodeBlock file="dhcp.sh" code={commandsExample} />
        <h3>Para que serve a máscara</h3>
        <p>Com ela, o computador decide sozinho se o destino está perto ou se o pacote vai para a saída:</p>
        <CodeBlock file="minha_rede.py" code={networkExample} />
        <p>
          Um endereço que começa com 169.254 é um bom sinal de defeito: o aparelho está ligado, mas o DHCP não respondeu.
        </p>
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <h3>Endereços especiais</h3>
        <FactTable rows={SPECIAL_ADDRESSES} />
        <h3>Opções mais usadas</h3>
        <FactTable rows={DHCP_OPTIONS} />
        <h3>No IPv6</h3>
        <p>
          O roteador anuncia o prefixo da rede, e cada aparelho completa o resto do endereço. Isso dispensa o DHCP em muitas
          redes.
        </p>
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seção 4.4.2, na parte do DHCP</li>
          <li>Forouzan, 4ª ed.: seção 21.1</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc2131">RFC 2131</a>, o DHCP
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc3927">RFC 3927</a>, os endereços 169.254
          </li>
        </ul>
      </>
    ),
  },
]
