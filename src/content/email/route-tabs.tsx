import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"

import orderExample from "./examples/escolhe_mx.py"
import { MAIL_RECORDS, MX_RULES, ROUTE_NUMBERS, WHO_KEEPS } from "./facts"

export const ROUTE_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          O endereço <code>bia@loja.example</code> não diz a que máquina ir. O IP precisa de um número, e quem o dá é o DNS, em
          dois passos: o domínio leva a um <strong>servidor de e-mail</strong>, e o nome dele leva a um <strong>IP</strong>.
        </p>
        <h3>Uma lista, não um só</h3>
        <p>
          O registro <strong>MX</strong> pode citar vários servidores, cada um com uma prioridade. Tenta-se primeiro o de menor
          número. Se ele não atende, vem o seguinte.
        </p>
        <h3>O roteador descarta, o servidor guarda</h3>
        <p>
          Os roteadores veem pacotes, não mensagens. Sem saída, um pacote é descartado, e o roteador não tenta de novo. Quem
          insiste é o seu servidor, que tem a mensagem inteira em disco.
        </p>
        <h3>Um reserva em outra rede</h3>
        <p>
          Se os dois servidores ficam no mesmo lugar, um cabo cortado leva ambos. Aqui, o <code>correio2</code> fica antes do
          cabo da loja, e continua acessível.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          As mudanças no DNS valem na hora, sem cópias antigas guardadas. Cada tentativa falha com um só pacote, quando o TCP
          insistiria algumas vezes. Os três servidores entregam na caixa da Bia; na prática, um reserva pode só guardar e repassar
          ao principal. O site também atende na porta 25, o que nem sempre acontece.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>Registros</h3>
        <FactTable rows={MAIL_RECORDS} />
        <h3>Que servidor tentar</h3>
        <FactTable rows={MX_RULES} />
        <h3>Quem guarda o quê</h3>
        <FactTable rows={WHO_KEEPS} />
        <h3>Por que o MX aponta para um nome</h3>
        <p>
          Assim o servidor pode mudar de IP sem que ninguém mexa no MX. E a loja pode deixar o site numa empresa e o e-mail em
          outra.
        </p>
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>A ordem das tentativas</h3>
        <p>
          O programa ordena os registros, sorteia os empates e pula quem está fora do ar. No fim, mil mensagens para dois
          servidores iguais:
        </p>
        <CodeBlock file="escolhe_mx.py" code={orderExample} />
        <h3>Num domínio de verdade</h3>
        <p>
          O comando <code>dig +short MX</code>, seguido de um domínio, mostra os registros publicados. No Windows, use{" "}
          <code>nslookup -type=mx</code>.
        </p>
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <h3>Números</h3>
        <FactTable rows={ROUTE_NUMBERS} />
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seções 2.4, 2.5 e 4.3</li>
          <li>Forouzan, 4ª ed.: seções 22.2, 25 e 26.2</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc5321">RFC 5321</a>, o SMTP: seção 5, sobre como achar o servidor
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc7505">RFC 7505</a>, o MX nulo
          </li>
        </ul>
      </>
    ),
  },
]
