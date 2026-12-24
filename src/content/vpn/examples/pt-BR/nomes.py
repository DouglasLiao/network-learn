"""Cada nome vai para o DNS que o conhece."""
import ipaddress

DOMINIO = "empresa.example"
REDE = ipaddress.ip_network("10.0.0.0/8")
PUBLICO = {
    "www.empresa.example": "203.0.113.10",
    "jornal.example": "203.0.113.80",
}
EMPRESA = {
    "www.empresa.example": "10.0.0.5",
    "intranet.empresa.example": "10.0.0.5",
}


def da_empresa(nome):
    # O ponto evita aceitar "outraempresa.example".
    return nome == DOMINIO or nome.endswith(
        "." + DOMINIO
    )


def abre(nome, dividido):
    if dividido and da_empresa(nome):
        quem, tabela = "empresa", EMPRESA
    else:
        quem, tabela = "café", PUBLICO
    ip = tabela.get(nome)
    if ip is None:
        return f"{quem}: não existe"
    dentro = ipaddress.ip_address(ip) in REDE
    via = "túnel" if dentro else "direto"
    return f"{quem}: {ip}, {via}"


for dividido in (False, True):
    print("Dividido" if dividido else "Só o café")
    for nome in [*EMPRESA, "jornal.example"]:
        print(" ", nome.split(".")[0], end=" -> ")
        print(abre(nome, dividido))
# Só o café
#   www -> café: 203.0.113.10, direto
#   intranet -> café: não existe
#   jornal -> café: 203.0.113.80, direto
# Dividido
#   www -> empresa: 10.0.0.5, túnel
#   intranet -> empresa: 10.0.0.5, túnel
#   jornal -> café: 203.0.113.80, direto
