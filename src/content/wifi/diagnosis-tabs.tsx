import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"

import probeExample from "./examples/diagnostico.py"
import commandsExample from "./examples/diagnostico.sh"
import { DIAGNOSIS_COMMANDS, DIAGNOSIS_TESTS, PORTAL_ANSWERS } from "./facts"

export const DIAGNOSIS_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          O símbolo do Wi-Fi só diz uma coisa: há rádio até o roteador. Para uma página abrir, faltam o endereço, a saída, o
          provedor, o DNS e o próprio site. Qualquer um deles pode falhar.
        </p>
        <h3>De perto para longe</h3>
        <FactTable rows={DIAGNOSIS_TESTS} />
        <h3>Cada teste corta suspeitos</h3>
        <p>
          Um teste que <strong>passa</strong> ensina tanto quanto um que falha: tudo o que ele usou está bom. Se o ping para fora
          tem resposta, o rádio, o endereço, a saída e o provedor funcionam. Resta o DNS ou o site.
        </p>
        <h3>Sinais que enganam</h3>
        <ul>
          <li>Com a saída errada, os nomes ainda funcionam, porque o DNS da casa está na mesma rede.</li>
          <li>Num portal de hotel, os nomes também funcionam, e a página que abre não é a que você pediu.</li>
          <li>Sem resposta ao ping, o servidor pode estar bem. Alguns ignoram o ping de propósito.</li>
        </ul>
        <h3>O que o simulador simplifica</h3>
        <p>
          Há sempre um só defeito, e ele não muda durante os testes. O servidor de fora sempre responde ao ping, e nada fica
          guardado na memória do DNS. O portal barra o ping e deixa passar os nomes, o que é comum, mas não é regra. Os textos da
          tela são resumos do que cada sistema mostra.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>Três formas de não chegar</h3>
        <ul>
          <li>
            <strong>Rede inacessível:</strong> o computador não tem saída configurada. Nada foi enviado.
          </li>
          <li>
            <strong>Destino inacessível:</strong> ele perguntou por ARP quem tem o endereço da saída, e ninguém respondeu.
          </li>
          <li>
            <strong>Tempo esgotado:</strong> o pacote saiu, e não voltou nada. O defeito está mais longe, ou alguém o barrou.
          </li>
        </ul>
        <h3>O endereço 169.254</h3>
        <p>
          Sem resposta do DHCP, o aparelho escolhe um endereço sozinho nessa faixa. Ele só serve entre vizinhos: roteadores não
          repassam esses pacotes.
        </p>
        <h3>Como o portal aparece</h3>
        <p>
          O roteador responde no lugar do site e manda o navegador para a página de entrada. Com HTTPS isso não dá certo, porque o
          certificado não confere. Por isso o sistema testa sozinho um endereço sem HTTPS ao entrar na rede.
        </p>
        <FactTable rows={PORTAL_ANSWERS} />
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>À mão</h3>
        <CodeBlock file="diagnostico.sh" code={commandsExample} />
        <h3>Um programa que para no defeito</h3>
        <p>Ele faz os testes em ordem. O primeiro que falha diz onde procurar:</p>
        <CodeBlock file="diagnostico.py" code={probeExample} />
        <p>
          Ele não testa o roteador, porque o endereço dele muda de casa para casa. O ping também ficou de fora: em alguns
          sistemas, só o administrador pode enviá-lo.
        </p>
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <h3>Comandos</h3>
        <FactTable rows={DIAGNOSIS_COMMANDS} />
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seções 4.4.2, o DHCP, 4.4.3, o ICMP, e 5.7, um dia na vida de uma página</li>
          <li>Forouzan, 4ª ed.: seções 21.1 e 21.2</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc3927">RFC 3927</a>, os endereços 169.254
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc8952">RFC 8952</a>, os portais de entrada
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc6585">RFC 6585</a>, o código 511
          </li>
        </ul>
      </>
    ),
  },
]
