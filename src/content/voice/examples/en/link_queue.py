"""Voice and a download on the same 1 Mb/s exit."""
import heapq

RATE = 1000  # kb/s, or bits per millisecond


def longest_wait(priority):
    # Arrival in ms, bytes and who it is.
    times = range(0, 200, 20)
    voice = [(t, 200, "voice") for t in times]
    download = [(50, 1500, "download")] * 10
    coming = sorted(voice + download)
    queue, now, order, worst = [], 0, 0, 0
    while coming or queue:
        if not queue:
            now = max(now, coming[0][0])
        while coming and coming[0][0] <= now:
            t, size, who = coming.pop(0)
            rank = 0
            if priority and who != "voice":
                rank = 1
            item = (rank, order, t, size, who)
            heapq.heappush(queue, item)
            order += 1
        _, _, t, size, who = heapq.heappop(queue)
        if who == "voice":
            worst = max(worst, now - t)
        # What starts to leave goes all the way.
        now += size * 8 / RATE
    return round(worst, 1)


print("single queue:", longest_wait(False), "ms")
print("voice first: ", longest_wait(True), "ms")
for rate in (512, 1000, 10_000):
    ms = 1500 * 8 / rate
    print(f"1500 bytes at {rate} kb/s: {ms:.1f} ms")
# single queue: 110.0 ms
# voice first:  7.6 ms
# 1500 bytes at 512 kb/s: 23.4 ms
# 1500 bytes at 1000 kb/s: 12.0 ms
# 1500 bytes at 10000 kb/s: 1.2 ms
