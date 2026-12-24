"""Makes an HTTP request over a socket."""

import socket

SITE = "example.com"
PORT = 80
READ_SIZE = 4096


def build_request(site):
    lines = [
        "GET / HTTP/1.1",
        f"Host: {site}",
        "Connection: close",
        "\r\n",
    ]
    return "\r\n".join(lines).encode()


def receive_all(connection):
    """Reads until the server closes the connection."""
    response = b""
    while part := connection.recv(READ_SIZE):
        response += part
    return response


def main():
    address = (SITE, PORT)
    with socket.create_connection(
        address, 10
    ) as connection:
        connection.sendall(build_request(SITE))
        response = receive_all(connection)

    first_line = response.split(b"\r\n")[0]
    print(first_line.decode())  # HTTP/1.1 200 OK


if __name__ == "__main__":
    main()
