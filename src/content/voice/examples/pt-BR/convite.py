"""Um convite SIP e a escolha do formato do som."""

NOMES = {"0": "PCMU", "8": "PCMA", "111": "opus"}


def convite(de, para, ip, formatos):
    lista = " ".join(formatos)
    sdp = [
        "v=0",
        f"o=ana 1 1 IN IP4 {ip}",
        "s=-",
        f"c=IN IP4 {ip}",
        "t=0 0",
        f"m=audio 40000 RTP/AVP {lista}",
        "a=rtpmap:111 opus/48000/2",
    ]
    corpo = "\r\n".join(sdp) + "\r\n"
    sip = [
        f"INVITE sip:{para} SIP/2.0",
        f"Via: SIP/2.0/UDP {ip};branch=z9hG4bK77",
        "Max-Forwards: 70",
        f"From: <sip:{de}>;tag=19",
        f"To: <sip:{para}>",
        f"Call-ID: 4821@{ip}",
        "CSeq: 1 INVITE",
        f"Contact: <sip:ana@{ip}>",
        "Content-Type: application/sdp",
        f"Content-Length: {len(corpo)}",
    ]
    return "\r\n".join(sip) + "\r\n\r\n" + corpo


def responde(texto, aceitos):
    for linha in texto.splitlines():
        if linha.startswith("m=audio"):
            for tipo in linha.split()[3:]:
                if tipo in aceitos:
                    return f"200 OK, {NOMES[tipo]}"
    return "488 Not Acceptable Here"


texto = convite(
    "ana@voz.example",
    "beto@voz.example",
    "192.0.2.10",
    ["111", "0"],
)
print(texto)
print(responde(texto, {"111", "0"}))
print(responde(texto, {"0"}))
print(responde(texto, {"18"}))
# 200 OK, opus
# 200 OK, PCMU
# 488 Not Acceptable Here
