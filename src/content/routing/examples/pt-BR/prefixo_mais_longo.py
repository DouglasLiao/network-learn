"""Escolhe a rota de prefixo mais longo."""

from ipaddress import ip_address, ip_network

TABELA = {
    ip_network("0.0.0.0/0"): "provedor",
    ip_network("10.0.0.0/8"): "matriz",
    ip_network("10.20.0.0/16"): "filial",
}


def proximo_salto(destino):
    ip = ip_address(destino)
    redes = [rede for rede in TABELA if ip in rede]
    melhor = max(redes, key=lambda r: r.prefixlen)
    return TABELA[melhor]


def main():
    print(proximo_salto("10.20.3.4"))  # filial
    print(proximo_salto("10.99.0.1"))  # matriz
    print(proximo_salto("8.8.8.8"))  # provedor


if __name__ == "__main__":
    main()
