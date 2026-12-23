"""As duas conferências de quem recebe um pacote."""
import hashlib
import hmac

CHAVE = b"combinada antes, em segredo"
JANELA = 8


def conta(numero, texto):
    dados = numero.to_bytes(4, "big") + texto
    return hmac.digest(CHAVE, dados, hashlib.sha256)


class Gateway:
    def __init__(self):
        self.maior = 0
        self.vistos = set()

    def recebe(self, numero, texto, resumo):
        if numero <= self.maior - JANELA:
            return "velho demais"
        if numero in self.vistos:
            return "repetido"
        certo = conta(numero, texto)
        if not hmac.compare_digest(certo, resumo):
            return "alterado"
        # Só anota depois de conferir.
        self.vistos.add(numero)
        self.maior = max(self.maior, numero)
        return "aceito"


g = Gateway()
bom = b"Pague R$ 100"
retido = (1, bom, conta(1, bom))
segundo = (2, bom, conta(2, bom))
print(2, g.recebe(*segundo))
print(2, g.recebe(*segundo))
print(3, g.recebe(3, b"Pague R$ 900", conta(3, bom)))
print(3, g.recebe(3, bom, conta(3, bom)))
print(9, g.recebe(9, bom, conta(9, bom)))
print(1, g.recebe(*retido))
# 2 aceito
# 2 repetido
# 3 alterado
# 3 aceito
# 9 aceito
# 1 velho demais
