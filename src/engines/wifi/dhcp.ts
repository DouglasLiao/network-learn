import {
  addressAt,
  DEVICE_IDS,
  INITIAL_POOL,
  LEASE_TIME,
  ROUTER_ADDRESS,
  SELF_ASSIGNED,
  TIME_STEP,
  type DeviceId,
  type DhcpKind,
} from "@/constants/wifi"

export type Lease = { address: string, device: DeviceId, expires: number }

export type HomeState = Readonly<{
  /** How many addresses the router may lend. */
  pool: number
  /** Minutes since the start. */
  clock: number
  leases: readonly Lease[]
  /** Address in use by each device that is on. */
  online: Readonly<Partial<Record<DeviceId, string>>>
}>

export const START: HomeState = { pool: INITIAL_POOL, clock: 0, leases: [], online: {} }

export const BROADCAST = "255.255.255.255"
const NO_ADDRESS = "0.0.0.0"

export type DhcpMessage = {
  kind: DhcpKind
  from: DeviceId | "router"
  /** Everyone hears a broadcast. */
  to: DeviceId | "router" | "all"
  sourceIp: string
  targetIp: string
  /** Address that is being offered, asked for or confirmed. */
  about: string | null
}

export const isSelfAssigned = (address: string | undefined) => address?.startsWith("169.254.") ?? false

const poolOf = ({ pool }: HomeState) => Array.from({ length: pool }, (_, i) => addressAt(i))
export const freeAddresses = (state: HomeState) =>
  poolOf(state).filter((address) => state.leases.every((lease) => lease.address !== address))

/** Turns a device on. A device that still has a lease only confirms it, which takes half the messages. */
export function connect(state: HomeState, device: DeviceId): { state: HomeState, messages: readonly DhcpMessage[] } {
  const ask = (kind: DhcpKind, about: string | null): DhcpMessage => ({
    kind,
    from: device,
    to: "all",
    sourceIp: NO_ADDRESS,
    targetIp: BROADCAST,
    about,
  })
  const answer = (kind: DhcpKind, about: string): DhcpMessage => ({
    kind,
    from: "router",
    to: device,
    sourceIp: ROUTER_ADDRESS,
    targetIp: about,
    about,
  })

  const kept = state.leases.find((lease) => lease.device === device)
  const address = kept?.address ?? freeAddresses(state)[0]
  if (address === undefined) {
    return {
      state: { ...state, online: { ...state.online, [device]: SELF_ASSIGNED[device] } },
      messages: [ask("discover", null)],
    }
  }

  const confirmation = [ask("request", address), answer("ack", address)]
  return {
    state: {
      ...state,
      leases: [
        ...state.leases.filter((lease) => lease.device !== device),
        { address, device, expires: state.clock + LEASE_TIME },
      ].sort((a, b) => a.address.localeCompare(b.address)),
      online: { ...state.online, [device]: address },
    },
    messages: kept ? confirmation : [ask("discover", null), answer("offer", address), ...confirmation],
  }
}

/** Turns a device off. It says nothing, so the router keeps its address until the lease ends. */
export function disconnect(state: HomeState, device: DeviceId): HomeState {
  const online = { ...state.online }
  delete online[device]
  return { ...state, online }
}

/** Lets time pass. Devices that are on renew at half of the lease; the others lose it at the end. */
export function wait(state: HomeState): HomeState {
  const clock = state.clock + TIME_STEP
  return {
    ...state,
    clock,
    leases: state.leases.flatMap((lease) => {
      if (state.online[lease.device] === lease.address) {
        return [lease.expires - clock <= LEASE_TIME / 2 ? { ...lease, expires: clock + LEASE_TIME } : lease]
      }
      return lease.expires > clock ? [lease] : []
    }),
  }
}

/** Another size of pool starts the network over. */
export const withPool = (pool: number): HomeState => ({ ...START, pool })

export const devicesOnline = ({ online }: HomeState) => DEVICE_IDS.filter((id) => online[id] !== undefined)
