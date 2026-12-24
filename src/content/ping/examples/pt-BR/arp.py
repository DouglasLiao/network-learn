"""A pergunta que vem antes do primeiro ping."""
import struct
from ipaddress import ip_address, ip_interface

EU = ip_interface("192.168.0.10/24")
ROTEADOR = ip_address("192.168.0.1")
MEU_MAC = bytes.fromhex("00005e005310")
TODOS = b"\xff" * 6


def proximo(destino):
    """De quem é o MAC que falta descobrir?"""
    ip = ip_address(destino)
    return ip if ip in EU.network else ROTEADOR


def pergunta(alvo):
    # quadro: destino, origem e tipo ARP
    quadro = TODOS + MEU_MAC + b"\x08\x06"
    # Ethernet, IPv4, 6 e 4 bytes, pergunta
    arp = struct.pack(
        "!HHBBH", 1, 0x0800, 6, 4, 1
    )
    arp += MEU_MAC + EU.ip.packed
    # o MAC procurado vai zerado
    return quadro + arp + bytes(6) + alvo.packed


def main():
    for ip in ("192.168.0.30", "192.0.2.10"):
        print(ip, "-> MAC de", proximo(ip))
    # 192.168.0.30 -> MAC de 192.168.0.30
    # 192.0.2.10 -> MAC de 192.168.0.1

    dados = pergunta(proximo("192.168.0.30"))
    print(len(dados), "bytes")  # 42 bytes
    print(dados[:14].hex(" "))
    # ff ff ff ff ff ff 00 00 5e 00 53 10 08 06


if __name__ == "__main__":
    main()
