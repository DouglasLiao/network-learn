"""A network outage, seen by one and two TCPs."""

WAIT = 1.0  # Seconds until the first resend.


def attempts(outage):
    """Times at which a TCP sends the same part."""
    times, now, wait = [0.0], 0.0, WAIT
    while now < outage:
        now += wait
        times.append(now)
        wait *= 2  # Each delay doubles the next one.
    return times


for outage in (0.5, 2, 5, 12):
    # Both TCPs try again at the same times. Only the
    # last attempt finds the network back.
    times = attempts(outage)
    end = times[-1]
    # Over UDP, what left during the outage is lost.
    udp = sum(time >= outage for time in times)
    # Over TCP, everything stayed in the queue.
    tcp = len(times)
    print(f"Outage of {outage} s, back at {end:g} s")
    print("  copies that arrive over UDP:", udp)
    print("  copies that arrive over TCP:", tcp)
# Outage of 0.5 s, back at 1 s
#   copies that arrive over UDP: 1
#   copies that arrive over TCP: 2
# Outage of 2 s, back at 3 s
#   copies that arrive over UDP: 1
#   copies that arrive over TCP: 3
# Outage of 5 s, back at 7 s
#   copies that arrive over UDP: 1
#   copies that arrive over TCP: 4
# Outage of 12 s, back at 15 s
#   copies that arrive over UDP: 1
#   copies that arrive over TCP: 5
