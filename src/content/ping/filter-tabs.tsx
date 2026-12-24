import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"

import rulesExample from "./examples/filtro_icmp.sh"
import limitExample from "./examples/limite.py"
import { FILTER_ADVICE, TOO_BIG_STEPS } from "./facts"

export const FILTER_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          Bloquear o ICMP inteiro parece prudente: sem resposta, ninguém sabe quais computadores existem. Só que o ping é uma
          parte pequena do ICMP. O resto são <strong>avisos</strong> de que a própria rede precisa.
        </p>
        <h3>O que se ganha ao calar o ping</h3>
        <p>
          Uma varredura pergunta a cada endereço e anota quem responde. Uma inundação envia pedidos demais para ocupar a
          máquina e o enlace. Barrar ou limitar o pedido de eco reduz os dois.
        </p>
        <h3>O que quebra ao calar tudo</h3>
        <ul>
          <li>
            <strong>Pacotes grandes somem.</strong> O aviso de tipo 3, código 4, não chega, e a conexão abre e trava.
          </li>
          <li>
            <strong>O traceroute fica cego.</strong> Ele depende do tipo 11.
          </li>
          <li>
            <strong>O ping para fora falha.</strong> A resposta de eco também é ICMP que entra.
          </li>
        </ul>
        <h3>Esconder não é proteger</h3>
        <p>
          Quem testa portas TCP ainda acha o servidor. E um limite no firewall poupa o servidor, mas não o enlace: a inundação já
          ocupou o caminho até ali.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          As regras valem só para quatro mensagens, e só na entrada. O firewall não conta como salto. O traceroute envia um
          pedido ICMP por TTL. O servidor insiste três vezes com o mesmo tamanho, e muitos sistemas atuais acabam tentando um
          menor sozinhos.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>Um tipo, uma decisão</h3>
        <p>O filtro lê o tipo e o código no começo da mensagem ICMP. Um bom ponto de partida para o que chega de fora:</p>
        <FactTable rows={FILTER_ADVICE} />
        <h3>Como o servidor descobre o tamanho</h3>
        <FactTable rows={TOO_BIG_STEPS} />
        <p>
          O TCP usa isso em quase toda conexão. A maior parte das redes leva 1.500 bytes, mas túneis e VPNs levam menos. Por isso
          a falha aparece só para alguns visitantes e é difícil de achar.
        </p>
        <h3>O balde de fichas</h3>
        <p>
          O limite guarda algumas fichas e ganha novas com o tempo. Cada mensagem gasta uma. Sem fichas, ela é descartada. Um
          ping por segundo nunca esvazia o balde, e mil por segundo o esvaziam na hora.
        </p>
        <h3>Com memória, é mais fácil</h3>
        <p>
          Um firewall que acompanha conexões reconhece o aviso ligado a uma delas e o deixa entrar. Fica barrado o que ninguém
          de dentro provocou.
        </p>
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>As regras num firewall Linux</h3>
        <p>
          São as do simulador, com o pedido de eco limitado. A ordem importa: a última linha descarta o que sobrou.
        </p>
        <CodeBlock file="filtro_icmp.sh" code={rulesExample} />
        <p>Teste numa máquina sua, de preferência virtual. Elas exigem administrador.</p>
        <h3>O limite por dentro</h3>
        <CodeBlock file="limite.py" code={limitExample} />
        <p>Passam as 5 fichas guardadas e mais as que nascem durante aquele segundo.</p>
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <h3>Outros cuidados</h3>
        <ul>
          <li>No IPv6, bloquear tudo derruba a rede: o ICMPv6 faz também o trabalho do ARP.</li>
          <li>Pedidos para o endereço de difusão devem ficar de fora. Um só faria muitas máquinas responderem.</li>
          <li>O endereço de origem de um ping pode ser falso. Liberar por origem não basta.</li>
        </ul>
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seções 4.4.3, o ICMP e a varredura, e 8.9.1, os filtros de pacotes</li>
          <li>Forouzan, 4ª ed.: seções 21.2, o ICMP, e 32.4, os firewalls</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc1191">RFC 1191</a>, a descoberta do tamanho que cabe no caminho
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc2923">RFC 2923</a>, seção 2.1: as conexões que travam sem o aviso
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc4890">RFC 4890</a>, como filtrar o ICMPv6
          </li>
        </ul>
      </>
    ),
  },
]
