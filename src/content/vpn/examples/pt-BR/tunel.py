"""Um pacote IP dentro de outro, byte a byte."""
import ipaddress
import struct


def ip(de, para, protocolo, carga):
    cabecalho = struct.pack(
        "!BBHHHBBH4s4s",
        0x45,  # IPv4, 20 bytes
        0,
        20 + len(carga),
        0,
        0,
        64,  # TTL
        protocolo,
        0,  # A soma fica de fora aqui.
        ipaddress.ip_address(de).packed,
        ipaddress.ip_address(para).packed,
    )
    return cabecalho + carga


def mostra(nome, pacote):
    de = ipaddress.ip_address(pacote[12:16])
    para = ipaddress.ip_address(pacote[16:20])
    print(f"{nome}: {de} -> {para}, {len(pacote)} B")


def embrulho(tamanho):
    """Bytes no cabo, com ESP, AES-GCM e UDP."""
    fechado = -(-(tamanho + 2) // 4) * 4
    return 20 + 8 + 8 + 8 + fechado + 16


TCP, IP_EM_IP = 6, 4
dentro = ip("10.8.0.7", "10.0.0.5", TCP, bytes(80))
fora = ip(
    "192.0.2.30", "198.51.100.1", IP_EM_IP, dentro
)
mostra("O roteador vê", fora)
mostra("O gateway abre", fora[20:])
for tamanho in (100, 1438, 1439):
    cabe = embrulho(tamanho) <= 1500
    print(tamanho, "->", embrulho(tamanho), cabe)
# O roteador vê: 192.0.2.30 -> 198.51.100.1, 120 B
# O gateway abre: 10.8.0.7 -> 10.0.0.5, 100 B
# 100 -> 164 True
# 1438 -> 1500 True
# 1439 -> 1504 False
