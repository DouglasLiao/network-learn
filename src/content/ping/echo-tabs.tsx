import { getLocale, getTranslations } from "next-intl/server"

import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import HeaderDiagram from "@/components/lesson/HeaderDiagram"
import type { Tab } from "@/components/lesson/Tabs"
import { headerFields } from "@/content/header-fields"
import { TAGS, withLink } from "@/content/rich"

import { EXAMPLES } from "./examples"
import { ECHO_BITS } from "./facts"

export async function echoTabs(): Promise<readonly Tab[]> {
  const t = await getTranslations("ping-echo.tabs")
  const shared = await getTranslations("ping-shared.tabs")
  const examples = EXAMPLES[await getLocale()]
  return [
    {
      id: "resumo",
      label: t("resumo.label"),
      content: (
        <>
          <p>{t.rich("resumo.text1", TAGS)}</p>
          <h3>{t("resumo.title1")}</h3>
          <ul>
            <li>{t("resumo.item1")}</li>
            <li>{t("resumo.item2")}</li>
            <li>{t("resumo.item3")}</li>
          </ul>
          <h3>{t("resumo.title2")}</h3>
          <p>{t("resumo.text2")}</p>
          <h3>{t("resumo.title3")}</h3>
          <p>{t.rich("resumo.text3", TAGS)}</p>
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
          <p>{t("protocolo.text1")}</p>
          <HeaderDiagram
            label={t("protocolo.name1")}
            fields={headerFields(ECHO_BITS, t.raw("facts.echoHeader"))}
            initial={0}
          />
          <h3>{t("protocolo.title2")}</h3>
          <FactTable rows={t.raw("facts.replyRecipe")} />
          <h3>{t("protocolo.title3")}</h3>
          <p>{t.rich("protocolo.text2", TAGS)}</p>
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
          <CodeBlock {...examples.echo} />
          <p>{t("exemplo.text2")}</p>
        </>
      ),
    },
    {
      id: "especificacoes",
      label: t("especificacoes.label"),
      content: (
        <>
          <FactTable rows={shared.raw("facts.pingSpecs")} />
          <h3>{t("especificacoes.title1")}</h3>
          <FactTable rows={t.raw("facts.echoLimits")} />
          <h3>{t("especificacoes.title2")}</h3>
          <p>{t("especificacoes.text1")}</p>
          <h3>{t("especificacoes.title3")}</h3>
          <ul>
            <li>{t("especificacoes.item1")}</li>
            <li>{t("especificacoes.item2")}</li>
            <li>{t.rich("especificacoes.item3", withLink("https://www.rfc-editor.org/rfc/rfc792"))}</li>
            <li>{t.rich("especificacoes.item4", withLink("https://www.rfc-editor.org/rfc/rfc1122"))}</li>
          </ul>
        </>
      ),
    },
  ]
}
