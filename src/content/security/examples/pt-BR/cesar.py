"""Quebra a cifra de César testando tudo."""

LETRAS = "abcdefghijklmnopqrstuvwxyz"


def deslocar(texto, chave):
    giro = chave % 26
    novas = LETRAS[giro:] + LETRAS[:giro]
    tabela = str.maketrans(LETRAS, novas)
    return texto.translate(tabela)


def quebrar(cifrado, palavra):
    for chave in range(1, 26):
        texto = deslocar(cifrado, -chave)
        if palavra in texto:
            return chave, texto
    return None


def main():
    cifrado = deslocar("encontro na ponte", 7)
    print(cifrado)  # lujvuayv uh wvual
    print(quebrar(cifrado, "ponte"))
    # (7, 'encontro na ponte')


if __name__ == "__main__":
    main()
