import { OUTSIDE_ADDRESS, ROUTER_ADDRESS, SITE } from "@/constants/wifi"
import { HEALTHY, type Result } from "@/engines/wifi/diagnosis"

type Line = {
  id:
    | "setup"
    | "setupAlone"
    | "resolved"
    | "noResolver"
    | "resolverSilent"
    | "offline"
    | "noConnection"
    | "notFound"
    | "redirected"
    | "siteError"
    | "pageOk"
    | "reply"
    | "noRoute"
    | "noNeighbor"
    | "timeout"
  values?: Record<string, string>
}

/** Which line a test leaves on the screen, and its values. */
export function printResult({ test, outcome, setup }: Result): Line {
  if (setup) {
    const { address, gateway } = setup
    return gateway === null ? { id: "setupAlone", values: { address } } : { id: "setup", values: { address, gateway } }
  }
  if (test === "name") {
    if (outcome === "ok") return { id: "resolved", values: SITE }
    return { id: outcome === "no-route" ? "noResolver" : "resolverSilent" }
  }
  if (test === "page") {
    switch (outcome) {
      case "no-route":
        return { id: "offline" }
      case "no-neighbor":
        return { id: "noConnection", values: { address: SITE.address } }
      case "silence":
        return { id: "notFound", values: { name: SITE.name } }
      case "redirected":
        return { id: "redirected", values: { router: ROUTER_ADDRESS } }
      case "site-error":
        return { id: "siteError" }
      case "ok":
        return { id: "pageOk" }
    }
  }
  switch (outcome) {
    case "ok":
      return { id: "reply", values: { address: test === "router" ? ROUTER_ADDRESS : OUTSIDE_ADDRESS } }
    case "no-route":
      return { id: "noRoute" }
    case "no-neighbor":
      return { id: "noNeighbor", values: { address: HEALTHY.address } }
    default:
      return { id: "timeout" }
  }
}

/** What a result says, without telling the answer. */
export function readResult({ test, outcome }: Result) {
  const ok = outcome === "ok"
  switch (test) {
    case "address":
      return "address"
    case "router":
      return ok ? "routerOk" : "routerFailed"
    case "outside":
      return ok ? "outsideOk" : outcome === "silence" ? "outsideSilent" : "outsideFailed"
    case "name":
      return ok ? "nameOk" : "nameFailed"
    case "page":
      return outcome === "redirected" || outcome === "site-error" ? "pageAnswered" : "pageOther"
  }
}
