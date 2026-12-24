import { getLocale, getTranslations } from "next-intl/server"

import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"
import { TAGS, withLink } from "@/content/rich"

import { EXAMPLES } from "./examples"

export async function applicationTabs(): Promise<readonly Tab[]> {
  const t = await getTranslations("application.tabs")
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
            <li>{t.rich("resumo.item3", TAGS)}</li>
          </ul>
          <p>{t("resumo.text3")}</p>
          <h3>{t("resumo.title2")}</h3>
          <p>{t("resumo.text4")}</p>
          <p>{t("resumo.text5")}</p>
          <h3>{t("resumo.title3")}</h3>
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
          <ol>
            <li>{t("protocolo.item1")}</li>
            <li>{t("protocolo.item2")}</li>
            <li>{t("protocolo.item3")}</li>
          </ol>
          <p>{t("protocolo.text1")}</p>
          <h3>{t("protocolo.title2")}</h3>
          <FactTable rows={t.raw("facts.statusClasses")} />
          <h3>{t("protocolo.title3")}</h3>
          <FactTable rows={t.raw("facts.recordTypes")} />
          <h3>{t("protocolo.title4")}</h3>
          <p>{t.rich("protocolo.text2", TAGS)}</p>
        </>
      ),
    },
    {
      id: "exemplo",
      label: t("exemplo.label"),
      content: (
        <>
          <p>{t("exemplo.text1")}</p>
          <CodeBlock {...examples.python} />
          <p>{t("exemplo.text2")}</p>
          <h3>{t("exemplo.title1")}</h3>
          <CodeBlock {...examples.commands} />
          <p>{t.rich("exemplo.text3", TAGS)}</p>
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
          <ul>
            <li>{t("especificacoes.item1")}</li>
            <li>{t("especificacoes.item2")}</li>
            <li>{t.rich("especificacoes.item3", withLink("https://www.rfc-editor.org/rfc/rfc1034"))}</li>
            <li>{t.rich("especificacoes.item4", withLink("https://www.rfc-editor.org/rfc/rfc9110"))}</li>
          </ul>
        </>
      ),
    },
  ]
}
