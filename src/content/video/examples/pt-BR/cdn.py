"""Uma cópia de CDN com espaço para dois filmes."""
from collections import OrderedDict

# Em ms, do resolvedor a cada cópia.
IDA_E_VOLTA = {
    "provedor": {"cidade": 10, "exterior": 200},
    "distante": {"cidade": 200, "exterior": 10},
}


def escolhe(resolvedor):
    """O DNS da CDN só vê o resolvedor."""
    tempos = IDA_E_VOLTA[resolvedor]
    return min(tempos, key=tempos.get)


class Copia:
    def __init__(self, espaco):
        self.espaco = espaco
        self.filmes = OrderedDict()

    def entrega(self, filme):
        if filme in self.filmes:
            self.filmes.move_to_end(filme)
            return "já estava aqui"
        self.filmes[filme] = True  # Vem da origem.
        if len(self.filmes) <= self.espaco:
            return "buscou na origem"
        velho, _ = self.filmes.popitem(last=False)
        return f"buscou na origem, tirou {velho}"


for resolvedor in IDA_E_VOLTA:
    print(resolvedor, "->", escolhe(resolvedor))

copia = Copia(espaco=2)
for filme in ("farol", "trem", "farol", "gato"):
    print(f"{filme}: {copia.entrega(filme)}")
# provedor -> cidade
# distante -> exterior
# farol: buscou na origem
# trem: buscou na origem
# farol: já estava aqui
# gato: buscou na origem, tirou trem
