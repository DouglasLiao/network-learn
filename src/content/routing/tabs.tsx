import { getLocale, getTranslations } from "next-intl/server"

import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import HeaderDiagram from "@/components/lesson/HeaderDiagram"
import type { Tab } from "@/components/lesson/Tabs"
import { headerFields } from "@/content/header-fields"
import { TAGS, withLink } from "@/content/rich"

import { EXAMPLES } from "./examples"
import { IPV4_BITS } from "./facts"

export async function routingTabs(): Promise<readonly Tab[]> {
  const t = await getTranslations("routing.tabs")
  const examples = EXAMPLES[await getLocale()]
  return [
    {
      id: "resumo",
      label: t("resumo.label"),
      content: (
        <>
          <p>{t("resumo.text1")}</p>
          <ul>
            <li>{t.rich("resumo.item1", TAGS)}</li>
            <li>{t.rich("resumo.item2", TAGS)}</li>
          </ul>
          <p>{t("resumo.text2")}</p>
          <h3>{t("resumo.title1")}</h3>
          <ul>
            <li>{t.rich("resumo.item3", TAGS)}</li>
            <li>{t.rich("resumo.item4", TAGS)}</li>
          </ul>
          <p>{t("resumo.text3")}</p>
          <FactTable rows={t.raw("facts.algorithmsCompared")} />
          <h3>{t("resumo.title2")}</h3>
          <p>{t.rich("resumo.text4", TAGS)}</p>
          <h3>{t("resumo.title3")}</h3>
          <p>{t("resumo.text5")}</p>
          <h3>{t("resumo.title4")}</h3>
          <p>{t("resumo.text6")}</p>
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
          <h3>{t("protocolo.title2")}</h3>
          <ol>
            <li>{t("protocolo.item4")}</li>
            <li>{t("protocolo.item5")}</li>
            <li>{t("protocolo.item6")}</li>
          </ol>
          <h3>{t("protocolo.title3")}</h3>
          <p>{t("protocolo.text1")}</p>
          <HeaderDiagram label={t("protocolo.name1")} fields={headerFields(IPV4_BITS, t.raw("facts.ipv4Fields"))} initial={7} />
          <h3>{t("protocolo.title4")}</h3>
          <p>{t("protocolo.text2")}</p>
          <h3>{t("protocolo.title5")}</h3>
          <p>{t("protocolo.text3")}</p>
          <FactTable rows={t.raw("facts.fragments")} />
          <p>{t("protocolo.text4")}</p>
          <h3>{t("protocolo.title6")}</h3>
          <p>{t("protocolo.text5")}</p>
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
          <CodeBlock {...examples.traceroute} />
          <p>{t.rich("exemplo.text2", TAGS)}</p>
          <h3>{t("exemplo.title2")}</h3>
          <p>{t.rich("exemplo.text3", TAGS)}</p>
          <CodeBlock {...examples.prefix} />
          <p>{t.rich("exemplo.text4", TAGS)}</p>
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
          <p>{t("especificacoes.text1")}</p>
          <FactTable rows={t.raw("facts.privateRanges")} />
          <h3>{t("especificacoes.title2")}</h3>
          <FactTable rows={t.raw("facts.initialTtls")} />
          <h3>{t("especificacoes.title3")}</h3>
          <ul>
            <li>{t("especificacoes.item1")}</li>
            <li>{t("especificacoes.item2")}</li>
            <li>{t.rich("especificacoes.item3", withLink("https://www.rfc-editor.org/rfc/rfc791"))}</li>
            <li>{t.rich("especificacoes.item4", withLink("https://www.rfc-editor.org/rfc/rfc8200"))}</li>
            <li>{t.rich("especificacoes.item5", withLink("https://www.rfc-editor.org/rfc/rfc792"))}</li>
            <li>{t.rich("especificacoes.item6", withLink("https://www.rfc-editor.org/rfc/rfc1918"))}</li>
            <li>{t.rich("especificacoes.item7", withLink("https://www.rfc-editor.org/rfc/rfc2328"))}</li>
          </ul>
        </>
      ),
    },
  ]
}
