"""Faz um pedido HTTP sobre um socket."""

import socket

SITE = "example.com"
PORTA = 80
TAMANHO_DA_LEITURA = 4096


def montar_pedido(site):
    linhas = [
        "GET / HTTP/1.1",
        f"Host: {site}",
        "Connection: close",
        "\r\n",
    ]
    return "\r\n".join(linhas).encode()


def receber_tudo(conexao):
    """Lê até o servidor encerrar a conexão."""
    resposta = b""
    while parte := conexao.recv(TAMANHO_DA_LEITURA):
        resposta += parte
    return resposta


def main():
    endereco = (SITE, PORTA)
    with socket.create_connection(
        endereco, 10
    ) as conexao:
        conexao.sendall(montar_pedido(SITE))
        resposta = receber_tudo(conexao)

    primeira_linha = resposta.split(b"\r\n")[0]
    print(primeira_linha.decode())  # HTTP/1.1 200 OK


if __name__ == "__main__":
    main()
