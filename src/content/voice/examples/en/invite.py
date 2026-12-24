"""A SIP invitation and the choice of the sound format."""

NAMES = {"0": "PCMU", "8": "PCMA", "111": "opus"}


def invite(caller, callee, ip, formats):
    listed = " ".join(formats)
    sdp = [
        "v=0",
        f"o=ana 1 1 IN IP4 {ip}",
        "s=-",
        f"c=IN IP4 {ip}",
        "t=0 0",
        f"m=audio 40000 RTP/AVP {listed}",
        "a=rtpmap:111 opus/48000/2",
    ]
    body = "\r\n".join(sdp) + "\r\n"
    sip = [
        f"INVITE sip:{callee} SIP/2.0",
        f"Via: SIP/2.0/UDP {ip};branch=z9hG4bK77",
        "Max-Forwards: 70",
        f"From: <sip:{caller}>;tag=19",
        f"To: <sip:{callee}>",
        f"Call-ID: 4821@{ip}",
        "CSeq: 1 INVITE",
        f"Contact: <sip:ana@{ip}>",
        "Content-Type: application/sdp",
        f"Content-Length: {len(body)}",
    ]
    return "\r\n".join(sip) + "\r\n\r\n" + body


def answer(text, accepted):
    for line in text.splitlines():
        if line.startswith("m=audio"):
            for kind in line.split()[3:]:
                if kind in accepted:
                    return f"200 OK, {NAMES[kind]}"
    return "488 Not Acceptable Here"


text = invite(
    "ana@voz.example",
    "beto@voz.example",
    "192.0.2.10",
    ["111", "0"],
)
print(text)
print(answer(text, {"111", "0"}))
print(answer(text, {"0"}))
print(answer(text, {"18"}))
# 200 OK, opus
# 200 OK, PCMU
# 488 Not Acceptable Here
