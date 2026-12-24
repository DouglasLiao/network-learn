"""Pede a página; depois, só se mudou."""

from http.client import HTTPConnection

SITE = "example.com"


def pedir(cabecalhos):
    """Devolve código, data e tamanho."""
    conexao = HTTPConnection(SITE, timeout=10)
    try:
        conexao.request(
            "GET", "/", headers=cabecalhos
        )
        resposta = conexao.getresponse()
        data = resposta.getheader("Last-Modified")
        return resposta.status, data, len(resposta.read())
    finally:
        conexao.close()


def main():
    status, data, tamanho = pedir({})
    print(status, tamanho > 0)  # 200 True

    status, _, tamanho = pedir(
        {"If-Modified-Since": data}
    )
    print(status, tamanho)  # 304 0


if __name__ == "__main__":
    main()
