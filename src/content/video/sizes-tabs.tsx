import { getLocale, getTranslations } from "next-intl/server"

import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"
import { TAGS, withLink } from "@/content/rich"

import { EXAMPLES } from "./examples"

export async function sizesTabs(): Promise<readonly Tab[]> {
  const t = await getTranslations("video-sizes.tabs")
  const examples = EXAMPLES[await getLocale()]
  return [
    {
      id: "resumo",
      label: t("resumo.label"),
      content: (
        <>
          <p>{t.rich("resumo.text1", TAGS)}</p>
          <h3>{t("resumo.title1")}</h3>
          <p>{t("resumo.text2")}</p>
          <h3>{t("resumo.title2")}</h3>
          <p>{t.rich("resumo.text3", TAGS)}</p>
          <h3>{t("resumo.title3")}</h3>
          <p>{t("resumo.text4")}</p>
          <h3>{t("resumo.title4")}</h3>
          <p>{t("resumo.text5")}</p>
        </>
      ),
    },
    {
      id: "protocolo",
      label: t("protocolo.label"),
      content: (
        <>
          <h3>{t("protocolo.title1")}</h3>
          <FactTable rows={t.raw("facts.visibleFacts")} />
          <h3>{t("protocolo.title2")}</h3>
          <FactTable rows={t.raw("facts.paddingPlaces")} />
          <h3>{t("protocolo.title3")}</h3>
          <p>{t("protocolo.text1")}</p>
          <h3>{t("protocolo.title4")}</h3>
          <p>{t("protocolo.text2")}</p>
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
          <CodeBlock {...examples.size} />
        </>
      ),
    },
    {
      id: "especificacoes",
      label: t("especificacoes.label"),
      content: (
        <>
          <h3>{t("especificacoes.title1")}</h3>
          <FactTable rows={t.raw("facts.paddingCosts")} />
          <p>{t("especificacoes.text1")}</p>
          <h3>{t("especificacoes.title2")}</h3>
          <ul>
            <li>{t("especificacoes.item1")}</li>
            <li>{t("especificacoes.item2")}</li>
            <li>{t.rich("especificacoes.item3", withLink("https://www.rfc-editor.org/rfc/rfc9846"))}</li>
          </ul>
        </>
      ),
    },
  ]
}
