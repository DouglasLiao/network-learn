"""Three questions about who sent the message."""
import base64
import hashlib
import ipaddress

SPF = {
    "casa.example": ["192.0.2.0/24"],
    "caza.example": ["203.0.113.66/32"],
}


def spf(ip, envelope):
    ip = ipaddress.ip_address(ip)
    return any(ip in ipaddress.ip_network(network)
               for network in SPF[envelope])


def digest(body):
    """The bh= of DKIM: SHA-256 of the body."""
    raw = hashlib.sha256(body).digest()
    return base64.b64encode(raw).decode()


def dmarc(author, spf_ok, envelope, dkim_ok, signer):
    """One proof is enough, if it matches From."""
    return (spf_ok and envelope == author) or (
        dkim_ok and signer == author)


def main():
    # Eve uses her own domain on the envelope.
    passed = spf("203.0.113.66", "caza.example")
    print("Eve's SPF:", passed)
    # Eve's SPF: True
    valid = dmarc("casa.example", passed,
                  "caza.example", False, None)
    print("DMARC:", valid)
    # DMARC: False

    # A footer added on the way changes the digest.
    before = digest(b"Here is the bill.\r\n")
    after = digest(b"Here is the bill.\r\nList\r\n")
    print(before[:12], after[:12], before == after)
    # d1e86KOoQXRm ZwJeGAejebaA False


if __name__ == "__main__":
    main()
