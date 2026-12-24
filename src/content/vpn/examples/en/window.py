"""The two checks made by whoever gets a packet."""
import hashlib
import hmac

KEY = b"agreed beforehand, in secret"
WINDOW = 8


def digest_of(number, text):
    data = number.to_bytes(4, "big") + text
    return hmac.digest(KEY, data, hashlib.sha256)


class Gateway:
    def __init__(self):
        self.highest = 0
        self.seen = set()

    def receive(self, number, text, digest):
        if number <= self.highest - WINDOW:
            return "too old"
        if number in self.seen:
            return "repeated"
        right = digest_of(number, text)
        if not hmac.compare_digest(right, digest):
            return "altered"
        # Only noted after the check.
        self.seen.add(number)
        self.highest = max(self.highest, number)
        return "accepted"


g = Gateway()
good = b"Pay $100"
held = (1, good, digest_of(1, good))
second = (2, good, digest_of(2, good))
print(2, g.receive(*second))
print(2, g.receive(*second))
print(3, g.receive(3, b"Pay $900", digest_of(3, good)))
print(3, g.receive(3, good, digest_of(3, good)))
print(9, g.receive(9, good, digest_of(9, good)))
print(1, g.receive(*held))
# 2 accepted
# 2 repeated
# 3 altered
# 3 accepted
# 9 accepted
# 1 too old
