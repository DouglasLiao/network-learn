import { getLocale, getTranslations } from "next-intl/server"

import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"
import { TAGS, withLink } from "@/content/rich"

import { EXAMPLES } from "./examples"

export async function linkTabs(): Promise<readonly Tab[]> {
  const t = await getTranslations("link.tabs")
  const examples = EXAMPLES[await getLocale()]
  return [
    {
      id: "resumo",
      label: t("resumo.label"),
      content: (
        <>
          <p>{t("resumo.text1")}</p>
          <h3>{t("resumo.title1")}</h3>
          <p>{t("resumo.text2")}</p>
          <ul>
            <li>{t.rich("resumo.item1", TAGS)}</li>
            <li>{t.rich("resumo.item2", TAGS)}</li>
          </ul>
          <p>{t("resumo.text3")}</p>
          <h3>{t("resumo.title2")}</h3>
          <p>{t("resumo.text4")}</p>
          <h3>{t("resumo.title3")}</h3>
          <p>{t("resumo.text5")}</p>
          <p>{t("resumo.text6")}</p>
          <h3>{t("resumo.title4")}</h3>
          <p>{t("resumo.text7")}</p>
        </>
      ),
    },
    {
      id: "protocolo",
      label: t("protocolo.label"),
      content: (
        <>
          <h3>{t("protocolo.title1")}</h3>
          <table>
            <tbody>
              {t.raw("facts.frameParts").map(([name, size, text]: string[]) => (
                <tr key={name}>
                  <th scope="row">
                    <strong className="block text-ink">{name}</strong>
                    <span className="whitespace-nowrap">{size}</span>
                  </th>
                  <td>{text}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <h3>{t("protocolo.title2")}</h3>
          <ol>
            <li>{t("protocolo.item1")}</li>
            <li>{t("protocolo.item2")}</li>
            <li>{t("protocolo.item3")}</li>
          </ol>
          <p>{t("protocolo.text1")}</p>
          <p>{t("protocolo.text2")}</p>
          <h3>{t("protocolo.title3")}</h3>
          <ol>
            <li>{t("protocolo.item4")}</li>
            <li>{t("protocolo.item5")}</li>
            <li>{t("protocolo.item6")}</li>
            <li>{t("protocolo.item7")}</li>
            <li>{t("protocolo.item8")}</li>
          </ol>
          <p>{t("protocolo.text3")}</p>
          <h3>{t("protocolo.title4")}</h3>
          <ol>
            <li>{t("protocolo.item9")}</li>
            <li>{t("protocolo.item10")}</li>
            <li>{t("protocolo.item11")}</li>
          </ol>
          <p>{t("protocolo.text4")}</p>
        </>
      ),
    },
    {
      id: "exemplo",
      label: t("exemplo.label"),
      content: (
        <>
          <h3>{t("exemplo.title1")}</h3>
          <p>{t("exemplo.text1")}</p>
          <CodeBlock {...examples.backoff} />
          <h3>{t("exemplo.title2")}</h3>
          <p>{t.rich("exemplo.text2", TAGS)}</p>
          <CodeBlock {...examples.crc} />
          <p>{t("exemplo.text3")}</p>
          <h3>{t("exemplo.title3")}</h3>
          <CodeBlock {...examples.commands} />
        </>
      ),
    },
    {
      id: "especificacoes",
      label: t("especificacoes.label"),
      content: (
        <>
          <FactTable rows={t.raw("facts.specs")} />
          <h3>{t("especificacoes.title1")}</h3>
          <FactTable rows={t.raw("facts.csmaCd")} />
          <h3>{t("especificacoes.title2")}</h3>
          <ul>
            <li>{t("especificacoes.item1")}</li>
            <li>{t("especificacoes.item2")}</li>
            <li>{t.rich("especificacoes.item3", withLink("https://www.rfc-editor.org/rfc/rfc826"))}</li>
            <li>{t.rich("especificacoes.item4", withLink("https://www.rfc-editor.org/rfc/rfc894"))}</li>
            <li>{t("especificacoes.item5")}</li>
          </ul>
        </>
      ),
    },
  ]
}
