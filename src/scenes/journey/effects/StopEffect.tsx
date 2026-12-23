import { readColor } from "@/lib/colors"
import Equalizer from "@/scenes/shared/Equalizer"
import RadioWaves from "@/scenes/shared/RadioWaves"
import Tube from "@/scenes/shared/Tube"

import type { Effect } from "../maps/types"
import BlockedTraffic from "./BlockedTraffic"
import Broadcast from "./Broadcast"
import DataStream from "./DataStream"
import LayerFloors from "./LayerFloors"
import MailPile from "./MailPile"
import MailQueue from "./MailQueue"
import Pulses from "./Pulses"
import Signal from "./Signal"
import VideoParts from "./VideoParts"
import VideoReserve from "./VideoReserve"
import VoiceStream from "./VoiceStream"

/** Draws whichever animation a stop asked for. */
export default function StopEffect({ effect }: { effect: Effect }) {
  switch (effect.kind) {
    case "stream":
      return <DataStream {...effect} />
    case "signal":
      return <Signal {...effect} />
    case "blocked":
      return <BlockedTraffic {...effect} />
    case "pulses":
      return <Pulses {...effect} />
    case "waves":
      return (
        <RadioWaves
          center={effect.center}
          height={effect.center[1]}
          color={readColor(effect.color)}
          reach={effect.reach}
        />
      )
    case "broadcast":
      return <Broadcast {...effect} />
    case "layers":
      return <LayerFloors {...effect} />
    case "queue":
      return <MailQueue {...effect} />
    case "pile":
      return <MailPile {...effect} />
    case "equalizer":
      return <Equalizer center={effect.center} />
    case "voice":
      return <VoiceStream {...effect} />
    case "parts":
      return <VideoParts {...effect} />
    case "reserve":
      return <VideoReserve {...effect} />
    case "tunnel":
      return effect.path
        .slice(1)
        .map((to, i) => <Tube key={i} from={effect.path[i]} to={to} color={readColor(effect.color)} width={2.2} />)
  }
}
