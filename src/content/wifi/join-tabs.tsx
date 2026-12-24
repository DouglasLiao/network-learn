import { getLocale, getTranslations } from "next-intl/server"

import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"
import { TAGS, withLink } from "@/content/rich"

import { EXAMPLES } from "./examples"

export async function joinTabs(): Promise<readonly Tab[]> {
  const t = await getTranslations("wifi-join.tabs")
  const examples = EXAMPLES[await getLocale()]
  return [
    {
      id: "resumo",
      label: t("resumo.label"),
      content: (
        <>
          <p>{t.rich("resumo.text1", TAGS)}</p>
          <h3>{t("resumo.title1")}</h3>
          <ol>
            <li>{t.rich("resumo.item1", TAGS)}</li>
            <li>{t.rich("resumo.item2", TAGS)}</li>
            <li>{t.rich("resumo.item3", TAGS)}</li>
          </ol>
          <h3>{t("resumo.title2")}</h3>
          <p>{t.rich("resumo.text2", TAGS)}</p>
          <h3>{t("resumo.title3")}</h3>
          <p>{t("resumo.text3")}</p>
          <h3>{t("resumo.title4")}</h3>
          <p>{t("resumo.text4")}</p>
        </>
      ),
    },
    {
      id: "protocolo",
      label: t("protocolo.label"),
      content: (
        <>
          <h3>{t("protocolo.title1")}</h3>
          <FactTable rows={t.raw("facts.keyParts")} />
          <h3>{t("protocolo.title2")}</h3>
          <p>{t("protocolo.text1")}</p>
          <FactTable rows={t.raw("facts.wifiFrame")} />
          <h3>{t("protocolo.title3")}</h3>
          <p>{t.rich("protocolo.text2", TAGS)}</p>
          <h3>{t("protocolo.title4")}</h3>
          <p>{t("protocolo.text3")}</p>
        </>
      ),
    },
    {
      id: "exemplo",
      label: t("exemplo.label"),
      content: (
        <>
          <h3>{t("exemplo.title1")}</h3>
          <CodeBlock {...examples.key} />
          <p>{t("exemplo.text1")}</p>
          <p>{t("exemplo.text2")}</p>
        </>
      ),
    },
    {
      id: "especificacoes",
      label: t("especificacoes.label"),
      content: (
        <>
          <FactTable rows={t.raw("facts.wifiSpecs")} />
          <h3>{t("especificacoes.title1")}</h3>
          <FactTable rows={t.raw("facts.securityVersions")} />
          <h3>{t("especificacoes.title2")}</h3>
          <ul>
            <li>{t("especificacoes.item1")}</li>
            <li>{t("especificacoes.item2")}</li>
            <li>{t("especificacoes.item3")}</li>
            <li>{t.rich("especificacoes.item4", withLink("https://www.rfc-editor.org/rfc/rfc8018"))}</li>
          </ul>
        </>
      ),
    },
  ]
}
