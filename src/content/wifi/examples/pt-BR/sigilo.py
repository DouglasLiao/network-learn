"""Por que a gravação do WPA3 não se abre."""
import hashlib
import hmac
import secrets

P = 9223372036854771239  # primo pequeno
Q = (P - 1) // 2


def chave(*partes):
    texto = repr(partes).encode()
    return hashlib.sha256(texto).hexdigest()[:8]


def wpa2(senha, numeros):
    """Só entram a senha e o que se ouviu."""
    rede = hashlib.pbkdf2_hmac(
        "sha1", senha, b"Casa", 4096, 32
    )
    return hmac.digest(
        rede, numeros, "sha1"
    ).hex()[:8]


senha = b"trilho-nuvem-7-girafa"
no_ar = secrets.token_bytes(64)
print(wpa2(senha, no_ar) == wpa2(senha, no_ar))
# True: Eva repete a conta e abre tudo

# WPA3: cada lado tem um segredo próprio
resumo = hashlib.sha256(senha).digest()
base = pow(int.from_bytes(resumo), 2, P)


def compromisso():
    segredo = secrets.randbelow(Q - 2) + 2
    mascara = secrets.randbelow(Q - 2) + 2
    soma = (segredo + mascara) % Q
    return segredo, soma, pow(base, -mascara, P)


def comum(segredo, soma, elemento):
    ponto = pow(base, soma, P) * elemento
    return chave(pow(ponto, segredo, P))


a, soma_a, elem_a = compromisso()
b, soma_b, elem_b = compromisso()
voce = comum(a, soma_b, elem_b)
roteador = comum(b, soma_a, elem_a)
print(voce == roteador)  # True

# Eva tem a senha e as somas, mas não "a"
eva = comum(soma_a, soma_b, elem_b)
print(eva == voce)  # False
