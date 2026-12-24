import { TALK_RATE, TALK_START } from "@/constants/voice"
import { endOfTalk, simulateTalk, type Talk, type TalkSettings } from "@/engines/voice/talk"

import { useVoiceRun } from "./useVoiceRun"

const RUN = { start: TALK_START, simulate: simulateTalk, endOf: endOfTalk, rate: TALK_RATE }

/** A call over a network that changes on the way, heard with a wait that may follow it. */
export const useTalk = () => useVoiceRun<TalkSettings, Talk>(RUN)
