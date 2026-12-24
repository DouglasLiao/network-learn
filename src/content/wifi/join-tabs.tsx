import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"

import keyExample from "./examples/chave_wifi.py"
import { KEY_PARTS, SECURITY_VERSIONS, WIFI_FRAME, WIFI_SPECS } from "./facts"

export const JOIN_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          Num cabo, estar ligado já é estar na rede. No ar, qualquer um por perto alcança o roteador. Por isso o Wi-Fi tem uma
          etapa a mais: <strong>entrar</strong>.
        </p>
        <h3>Três momentos</h3>
        <ol>
          <li>
            <strong>Achar:</strong> o roteador anuncia a rede, e o computador também pode perguntar por ela.
          </li>
          <li>
            <strong>Apresentar-se:</strong> o roteador anota o computador na lista de associados. A senha ainda não entrou na
            história.
          </li>
          <li>
            <strong>Combinar a chave:</strong> quatro mensagens provam que os dois sabem a senha e criam a chave que cifra tudo
            depois.
          </li>
        </ol>
        <h3>Provar sem contar</h3>
        <p>
          Cada lado sorteia um número e o manda às claras. Com os dois números e a senha, ambos calculam a mesma chave, cada um
          no seu canto. O que viaja é uma <strong>assinatura</strong> feita com ela. Se a do computador bate com a conta do
          roteador, a senha é a mesma.
        </p>
        <h3>O que Eva consegue fazer</h3>
        <p>
          Ela grava os números e a assinatura, e isso basta para testar palpites em casa: refaz a conta com cada senha até a
          assinatura bater. Uma senha comum cai logo. Uma longa e fora de listas não cai na prática.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          As contas são as do WPA2, mas a assinatura cobre um texto curto, e não a mensagem inteira. As confirmações de cada
          quadro não aparecem. Um roteador real repete a 1 de 4 algumas vezes antes de desistir.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>De onde vem cada chave</h3>
        <FactTable rows={KEY_PARTS} />
        <h3>O quadro do Wi-Fi</h3>
        <p>
          Ele tem três endereços, e não dois, porque quem transmite pelo ar pode não ser a origem. O roteador recebe o quadro,
          troca o formato e o repassa pela Ethernet.
        </p>
        <FactTable rows={WIFI_FRAME} />
        <h3>Por que não dá para detectar colisão</h3>
        <p>
          O próprio sinal é tão mais forte que o dos outros que um rádio não ouve ninguém enquanto fala. Em vez de detectar, o
          Wi-Fi <strong>evita</strong>: escuta, espera um tempo sorteado, transmite e aguarda a confirmação. Sem ela, tenta de
          novo. É o CSMA/CA.
        </p>
        <h3>O terminal escondido</h3>
        <p>
          Dois computadores podem alcançar o roteador sem se ouvirem. Cada um acha o ar livre, e os quadros colidem no meio.
          Com RTS e CTS, o roteador avisa a todos de quem é a vez.
        </p>
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>A senha vira chave</h3>
        <CodeBlock file="chave_wifi.py" code={keyExample} />
        <p>
          A última linha depende do seu computador. As 4.096 voltas existem para esse número ser baixo, mas placas de vídeo
          testam centenas de milhares por segundo, ou mais. O que protege é a senha não ser previsível.
        </p>
        <p>
          O nome da rede entra na conta, então uma lista calculada para &ldquo;Casa&rdquo; não serve para outra rede. É mais um
          motivo para trocar o nome de fábrica.
        </p>
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <FactTable rows={WIFI_SPECS} />
        <h3>As gerações de proteção</h3>
        <FactTable rows={SECURITY_VERSIONS} />
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seções 6.3, o Wi-Fi, e 8.8, a proteção dele</li>
          <li>Forouzan, 4ª ed.: seção 14.1</li>
          <li>IEEE 802.11, a norma</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc8018">RFC 8018</a>, o PBKDF2, que transforma a senha em chave
          </li>
        </ul>
      </>
    ),
  },
]
