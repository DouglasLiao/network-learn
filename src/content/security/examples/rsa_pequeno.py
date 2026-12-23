"""RSA com primos minúsculos, só para ver."""

P, Q = 61, 53
N = P * Q  # 3233, público
E = 17  # público
D = pow(E, -1, (P - 1) * (Q - 1))  # privado


def main():
    print(D)  # 2753
    cifrada = pow(ord("A"), E, N)
    print(cifrada)  # 2790
    print(chr(pow(cifrada, D, N)))  # A


if __name__ == "__main__":
    main()
