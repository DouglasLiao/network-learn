"""Adaptive delay: averages of the trip and the deviation."""

U = 0.05  # weight of the newest packet
K = 4  # deviations of margin

# Trip times of each sentence, in ms.
sentences = {
    "calm": [62, 70, 65, 81, 60, 74, 68, 77] * 5,
    "bad": [185, 240, 190, 225, 181, 205] * 7,
    "still bad": [188, 236, 192, 221, 183] * 8,
    "calm again": [64, 71, 60, 79, 66, 73] * 7,
    "calm at last": [61, 75, 69, 62, 80, 67] * 7,
}

average, deviation = 70.0, 10.0
for name, trips in sentences.items():
    delay = None
    on_time = 0
    for trip in trips:
        average = (1 - U) * average + U * trip
        gap = abs(trip - average)
        deviation = (1 - U) * deviation + U * gap
        if delay is None:  # Only at its start.
            delay = average + K * deviation
        on_time += trip <= delay
    share = 100 * on_time / len(trips)
    print(f"{name:14}{delay:3.0f} ms,", end=" ")
    print(f"{share:.0f}% heard")
# calm          109 ms, 100% heard
# bad           121 ms, 0% heard
# still bad     318 ms, 100% heard
# calm again    298 ms, 100% heard
# calm at last  219 ms, 100% heard
