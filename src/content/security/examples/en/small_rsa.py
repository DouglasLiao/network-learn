"""RSA with tiny primes, just to see it work."""

P, Q = 61, 53
N = P * Q  # 3233, public
E = 17  # public
D = pow(E, -1, (P - 1) * (Q - 1))  # private


def main():
    print(D)  # 2753
    encrypted = pow(ord("A"), E, N)
    print(encrypted)  # 2790
    print(chr(pow(encrypted, D, N)))  # A


if __name__ == "__main__":
    main()
