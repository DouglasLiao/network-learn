import { getLocale, getTranslations } from "next-intl/server"

import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"
import CodeComparison from "@/components/signal/CodeComparison"
import { TAGS } from "@/content/rich"

import { EXAMPLES } from "./examples"

export async function signalTabs(): Promise<readonly Tab[]> {
  const t = await getTranslations("signal.tabs")
  const examples = EXAMPLES[await getLocale()]
  return [
    {
      id: "resumo",
      label: t("resumo.label"),
      content: (
        <>
          <p>{t("resumo.text1")}</p>
          <h3>{t("resumo.title1")}</h3>
          <ul>
            <li>{t.rich("resumo.item1", TAGS)}</li>
            <li>{t.rich("resumo.item2", TAGS)}</li>
            <li>{t.rich("resumo.item3", TAGS)}</li>
          </ul>
          <p>{t("resumo.text2")}</p>
          <h3>{t("resumo.title2")}</h3>
          <p>{t("resumo.text3")}</p>
          <h3>{t("resumo.title3")}</h3>
          <p>{t("resumo.text4")}</p>
          <h3>{t("resumo.title4")}</h3>
          <p>{t.rich("resumo.text5", TAGS)}</p>
          <h3>{t("resumo.title5")}</h3>
          <p>{t("resumo.text6")}</p>
        </>
      ),
    },
    {
      id: "sinais",
      label: t("sinais.label"),
      content: (
        <>
          <h3>{t("sinais.title1")}</h3>
          <ul>
            <li>{t.rich("sinais.item1", TAGS)}</li>
            <li>{t.rich("sinais.item2", TAGS)}</li>
            <li>{t.rich("sinais.item3", TAGS)}</li>
          </ul>
          <h3>{t("sinais.title2")}</h3>
          <p>{t.rich("sinais.text1", TAGS)}</p>
          <h3>{t("sinais.title3")}</h3>
          <p>{t("sinais.text2")}</p>
          <FactTable rows={t.raw("facts.modulations")} />
          <p>{t.rich("sinais.text3", TAGS)}</p>
          <h3>{t("sinais.title4")}</h3>
          <ol>
            <li>{t.rich("sinais.item4", TAGS)}</li>
            <li>{t.rich("sinais.item5", TAGS)}</li>
          </ol>
          <p>{t("sinais.text4")}</p>
          <h3>{t("sinais.title5")}</h3>
          <FactTable rows={t.raw("facts.media")} />
        </>
      ),
    },
    {
      id: "exemplo",
      label: t("exemplo.label"),
      content: (
        <>
          <h3>{t("exemplo.title1")}</h3>
          <p>{t.rich("exemplo.text1", TAGS)}</p>
          <CodeComparison />
          <h3>{t("exemplo.title2")}</h3>
          <p>{t("exemplo.text2")}</p>
          <CodeBlock {...examples.python} />
          <p>{t("exemplo.text3")}</p>
          <p>{t("exemplo.text4")}</p>
        </>
      ),
    },
    {
      id: "especificacoes",
      label: t("especificacoes.label"),
      content: (
        <>
          <h3>{t("especificacoes.title1")}</h3>
          <FactTable rows={t.raw("facts.formulas")} />
          <h3>{t("especificacoes.title2")}</h3>
          <FactTable rows={t.raw("facts.specs")} />
          <h3>{t("especificacoes.title3")}</h3>
          <ul>
            <li>{t("especificacoes.item1")}</li>
            <li>{t("especificacoes.item2")}</li>
          </ul>
        </>
      ),
    },
  ]
}
