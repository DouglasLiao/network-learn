import { getLocale, getTranslations } from "next-intl/server"

import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import HeaderDiagram from "@/components/lesson/HeaderDiagram"
import type { Tab } from "@/components/lesson/Tabs"
import { headerFields } from "@/content/header-fields"
import { TAGS, withLink } from "@/content/rich"

import { EXAMPLES } from "./examples"
import { TCP_BITS, UDP_BITS } from "./facts"

export async function transportTabs(): Promise<readonly Tab[]> {
  const t = await getTranslations("transport.tabs")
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
          <h3>{t("resumo.title2")}</h3>
          <p>{t("resumo.text3")}</p>
          <FactTable rows={t.raw("facts.tcpAndUdp")} />
          <h3>{t("resumo.title3")}</h3>
          <ul>
            <li>{t.rich("resumo.item3", TAGS)}</li>
            <li>{t.rich("resumo.item4", TAGS)}</li>
          </ul>
          <p>{t("resumo.text4")}</p>
          <h3>{t("resumo.title4")}</h3>
          <p>{t("resumo.text5")}</p>
          <p>{t("resumo.text6")}</p>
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
            <li>{t.rich("protocolo.item1", TAGS)}</li>
            <li>{t.rich("protocolo.item2", TAGS)}</li>
            <li>{t.rich("protocolo.item3", TAGS)}</li>
          </ol>
          <h3>{t("protocolo.title2")}</h3>
          <ol>
            <li>{t.rich("protocolo.item4", TAGS)}</li>
            <li>{t.rich("protocolo.item5", TAGS)}</li>
            <li>{t.rich("protocolo.item6", TAGS)}</li>
          </ol>
          <p>{t("protocolo.text1")}</p>
          <h3>{t("protocolo.title3")}</h3>
          <p>{t("protocolo.text2")}</p>
          <HeaderDiagram label={t("protocolo.name1")} fields={headerFields(TCP_BITS, t.raw("facts.tcpFields"))} initial={2} />
          <h3>{t("protocolo.title4")}</h3>
          <p>{t("protocolo.text3")}</p>
          <HeaderDiagram label={t("protocolo.name2")} fields={headerFields(UDP_BITS, t.raw("facts.udpFields"))} initial={1} />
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
          <CodeBlock {...examples.loss} />
          <p>{t("exemplo.text2")}</p>
          <h3>{t("exemplo.title2")}</h3>
          <p>{t("exemplo.text3")}</p>
          <CodeBlock {...examples.request} />
          <p>{t.rich("exemplo.text4", TAGS)}</p>
          <p>{t.rich("exemplo.text5", TAGS)}</p>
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
          <FactTable rows={t.raw("facts.portRanges")} />
          <h3>{t("especificacoes.title2")}</h3>
          <FactTable rows={t.raw("facts.commonPorts")} />
          <h3>{t("especificacoes.title3")}</h3>
          <ul>
            <li>{t("especificacoes.item1")}</li>
            <li>{t("especificacoes.item2")}</li>
            <li>{t.rich("especificacoes.item3", withLink("https://www.rfc-editor.org/rfc/rfc9293"))}</li>
            <li>{t.rich("especificacoes.item4", withLink("https://www.rfc-editor.org/rfc/rfc5681"))}</li>
            <li>{t.rich("especificacoes.item5", withLink("https://www.rfc-editor.org/rfc/rfc6928"))}</li>
            <li>{t.rich("especificacoes.item6", withLink("https://www.rfc-editor.org/rfc/rfc768"))}</li>
          </ul>
        </>
      ),
    },
  ]
}
