"""Em que ordem tentar os servidores."""
import random

MX = {
    "loja.example": [
        (20, "correio2.loja.example"),
        (10, "correio1.loja.example"),
    ],
    "banca.example": [
        (10, "a.banca.example"),
        (10, "b.banca.example"),
    ],
    "blog.example": [],
}


def ordem(dominio):
    registros = MX[dominio]
    if not registros:
        # Sem MX, vale o endereço do domínio.
        return [dominio]
    # Entre iguais, a sorte decide.
    sorteio = [(p, random.random(), s)
               for p, s in registros]
    return [s for _, _, s in sorted(sorteio)]


def entrega(dominio, fora_do_ar=()):
    for servidor in ordem(dominio):
        if servidor not in fora_do_ar:
            return servidor
    return "fila"


def main():
    print(entrega("loja.example"))
    # correio1.loja.example
    print(entrega("loja.example",
                  {"correio1.loja.example"}))
    # correio2.loja.example
    print(entrega("blog.example"))
    # blog.example
    print(entrega("blog.example", {"blog.example"}))
    # fila

    random.seed(1)
    vezes = [entrega("banca.example")
             for _ in range(1000)]
    print(vezes.count("a.banca.example"))
    # 527


if __name__ == "__main__":
    main()
