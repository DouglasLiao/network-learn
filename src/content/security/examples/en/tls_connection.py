"""Shows what a TLS connection agreed on."""

import socket
import ssl

SITE = "www.python.org"
PORT = 443


def inspect(site):
    """Returns version, cipher and expiry date."""
    context = ssl.create_default_context()
    address = (site, PORT)
    with (
        socket.create_connection(address, 10) as connection,
        context.wrap_socket(
            connection, server_hostname=site
        ) as tls,
    ):
        certificate = tls.getpeercert()
        return (
            tls.version(),
            tls.cipher()[0],
            certificate["notAfter"],
        )


def main():
    version, cipher, expiry = inspect(SITE)
    print(version)  # TLSv1.3
    print(cipher)  # TLS_AES_128_GCM_SHA256
    print(expiry)  # changes at each renewal


if __name__ == "__main__":
    main()
