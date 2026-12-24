"""Mostra o que uma conexão TLS combinou."""

import socket
import ssl

SITE = "www.python.org"
PORTA = 443


def inspecionar(site):
    """Devolve versão, cifra e validade."""
    contexto = ssl.create_default_context()
    endereco = (site, PORTA)
    with (
        socket.create_connection(endereco, 10) as conexao,
        contexto.wrap_socket(
            conexao, server_hostname=site
        ) as tls,
    ):
        certificado = tls.getpeercert()
        return (
            tls.version(),
            tls.cipher()[0],
            certificado["notAfter"],
        )


def main():
    versao, cifra, validade = inspecionar(SITE)
    print(versao)  # TLSv1.3
    print(cifra)  # TLS_AES_128_GCM_SHA256
    print(validade)  # muda a cada renovação


if __name__ == "__main__":
    main()
