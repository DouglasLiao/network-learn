/** Sizes of the fields of an ICMP echo message, in the order of `facts.echoHeader`. */
export const ECHO_BITS = [8, 8, 16, 16, 16, 32]
/** Sizes of the fields of an ARP message, in the order of `facts.arpMessage`. The last two are drawn shorter. */
export const ARP_BITS = [16, 16, 8, 8, 16, 32, 32]
