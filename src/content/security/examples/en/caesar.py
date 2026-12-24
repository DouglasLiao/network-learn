"""Breaks the Caesar cipher by trying every key."""

LETTERS = "abcdefghijklmnopqrstuvwxyz"


def shift(text, key):
    turn = key % 26
    moved = LETTERS[turn:] + LETTERS[:turn]
    table = str.maketrans(LETTERS, moved)
    return text.translate(table)


def crack(ciphertext, word):
    for key in range(1, 26):
        text = shift(ciphertext, -key)
        if word in text:
            return key, text
    return None


def main():
    ciphertext = shift("meet at the bridge", 7)
    print(ciphertext)  # tlla ha aol iypknl
    print(crack(ciphertext, "bridge"))
    # (7, 'meet at the bridge')


if __name__ == "__main__":
    main()
