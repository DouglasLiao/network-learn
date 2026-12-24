"""Da senha à chave do Wi-Fi (WPA2)."""
import hashlib
import time

REDE = "Casa"
VOLTAS = 4096


def chave_da_rede(senha, rede=REDE):
    return hashlib.pbkdf2_hmac(
        "sha1",
        senha.encode(),
        rede.encode(),
        VOLTAS,
        32,
    )


def main():
    chave = chave_da_rede("sol12345")
    print(chave.hex()[:12])
    # 3d5d924773ae, como no simulador

    # O nome da rede entra na conta
    outra = chave_da_rede(
        "sol12345", "Vizinho"
    )
    print(chave == outra)  # False

    inicio = time.perf_counter()
    for i in range(100):
        chave_da_rede(f"tentativa{i}")
    gasto = time.perf_counter() - inicio
    print(f"{100 / gasto:.0f} por segundo")


if __name__ == "__main__":
    main()
