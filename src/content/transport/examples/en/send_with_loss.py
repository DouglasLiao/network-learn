"""Sends segments and loses one."""

SEGMENTS = 6
LOST = 2
DUPLICATE_ACKS = 3


class Receiver:
    def __init__(self):
        self.expected = 1
        self.stored = set()

    def receive(self, segment):
        """Stores it and returns the ACK."""
        self.stored.add(segment)
        while self.expected in self.stored:
            self.stored.remove(self.expected)
            self.expected += 1
        return self.expected


def show(sent, ack, receiver):
    stored = sorted(receiver.stored)
    print(f"{sent}: ACK {ack}, stores {stored}")


def main():
    receiver = Receiver()
    last_ack, duplicates = 1, 0

    for segment in range(1, SEGMENTS + 1):
        if segment == LOST:
            print(f"{segment}: lost")
            continue
        ack = receiver.receive(segment)
        show(segment, ack, receiver)
        duplicates += ack == last_ack
        last_ack = ack

    if duplicates >= DUPLICATE_ACKS:
        ack = receiver.receive(last_ack)
        show(f"{last_ack} again", ack, receiver)


if __name__ == "__main__":
    main()

# 1: ACK 2, stores []
# 2: lost
# 3: ACK 2, stores [3]
# 4: ACK 2, stores [3, 4]
# 5: ACK 2, stores [3, 4, 5]
# 6: ACK 2, stores [3, 4, 5, 6]
# 2 again: ACK 7, stores []
