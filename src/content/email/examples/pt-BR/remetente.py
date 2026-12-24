"""Três perguntas sobre quem mandou a mensagem."""
import base64
import hashlib
import ipaddress

SPF = {
    "casa.example": ["192.0.2.0/24"],
    "caza.example": ["203.0.113.66/32"],
}


def spf(ip, envelope):
    ip = ipaddress.ip_address(ip)
    return any(ip in ipaddress.ip_network(rede)
               for rede in SPF[envelope])


def resumo(corpo):
    """O bh= do DKIM: SHA-256 do corpo."""
    bruto = hashlib.sha256(corpo).digest()
    return base64.b64encode(bruto).decode()


def dmarc(de, spf_ok, envelope, dkim_ok, quem):
    """Uma prova basta, se for do domínio do De."""
    return (spf_ok and envelope == de) or (
        dkim_ok and quem == de)


def main():
    # Eva usa o próprio domínio no envelope.
    passou = spf("203.0.113.66", "caza.example")
    print("SPF da Eva:", passou)
    # SPF da Eva: True
    vale = dmarc("casa.example", passou,
                 "caza.example", False, None)
    print("DMARC:", vale)
    # DMARC: False

    # Um rodapé no caminho muda o resumo do corpo.
    antes = resumo(b"Segue o boleto.\r\n")
    depois = resumo(b"Segue o boleto.\r\nLista\r\n")
    print(antes[:12], depois[:12], antes == depois)
    # M1F3yyq4voW8 5ZrOyneqIPHV False


if __name__ == "__main__":
    main()
