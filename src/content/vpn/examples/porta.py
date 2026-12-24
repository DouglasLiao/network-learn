"""O gateway confere o pacote que saiu do túnel."""
from ipaddress import ip_address, ip_network

# Para cada SPI: quem é, de onde e para onde pode.
DENTRO = "10.0.0.0/24"
ACORDOS = {
    0x5A1C: ("Ana", "10.8.0.7/32", DENTRO),
    0x7E02: ("Filial", "10.2.0.0/16", DENTRO),
}


def confere(spi, origem, destino):
    if spi not in ACORDOS:
        return "barra: sem acordo, sem chave"
    # Aqui entram número, integridade e decifra.
    quem, de, para = ACORDOS[spi]
    if ip_address(origem) not in ip_network(de):
        return f"barra: {quem} não é {origem}"
    if ip_address(destino) not in ip_network(para):
        return f"barra: {quem} não vai a {destino}"
    return f"entrega: {quem} -> {destino}"


print(confere(0x5A1C, "10.8.0.7", "10.0.0.5"))
print(confere(0x7E02, "10.2.0.15", "10.0.0.5"))
print(confere(0x7E02, "10.8.0.7", "10.0.0.5"))
print(confere(0x5A1C, "10.8.0.7", "10.0.9.4"))
print(confere(0x33F0, "10.8.0.7", "10.0.0.5"))
# entrega: Ana -> 10.0.0.5
# entrega: Filial -> 10.0.0.5
# barra: Filial não é 10.8.0.7
# barra: Ana não vai a 10.0.9.4
# barra: sem acordo, sem chave
