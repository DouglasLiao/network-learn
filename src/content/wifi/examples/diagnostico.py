"""Até onde vai a sua internet?"""
import http.client
import ipaddress
import socket

FORA = "1.1.1.1"
SITE = "example.com"


def meu_endereco():
    # UDP não envia nada ao "conectar"
    with socket.socket(
        socket.AF_INET, socket.SOCK_DGRAM
    ) as s:
        s.connect((FORA, 53))
        eu = s.getsockname()[0]
    ip = ipaddress.ip_address(eu)
    if ip.is_link_local:
        raise OSError("169.254: sem DHCP")
    return "tenho endereço"


def chego_la_fora():
    socket.create_connection((FORA, 443), 3).close()
    return "há caminho"


def sei_o_nome():
    socket.getaddrinfo(SITE, 80)
    return "o DNS responde"


def abro_a_pagina():
    socket.setdefaulttimeout(3)
    site = http.client.HTTPConnection(SITE)
    site.request("HEAD", "/")
    status = site.getresponse().status
    if status != 200:
        raise OSError(f"veio {status}: portal?")
    return "200, é o site"


for teste in (
    meu_endereco,
    chego_la_fora,
    sei_o_nome,
    abro_a_pagina,
):
    try:
        print("ok   ", teste())
    except OSError as erro:
        print("falha", teste.__name__, erro)
        break
