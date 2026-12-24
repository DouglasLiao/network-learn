"""O que o DHCP ensina ao computador."""
import ipaddress

# Endereço e máscara, como no ACK
EU = ipaddress.ip_interface(
    "192.168.0.100/24"
)


def caminho(destino):
    """Direto ou pelo roteador?"""
    ip = ipaddress.ip_address(destino)
    if ip.is_link_local:
        return "sem DHCP, só na rede local"
    if ip in EU.network:
        return "direto, por ARP"
    return "pelo roteador"


def main():
    print(EU.network.broadcast_address)
    # 192.168.0.255
    for destino in (
        "192.168.0.101",
        "192.0.2.10",
        "169.254.33.77",
    ):
        print(destino, caminho(destino))
    # 192.168.0.101 direto, por ARP
    # 192.0.2.10 pelo roteador
    # 169.254.33.77 sem DHCP, só na...


if __name__ == "__main__":
    main()
