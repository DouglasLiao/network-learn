"""Each name goes to the DNS that knows it."""
import ipaddress

DOMAIN = "empresa.example"
NETWORK = ipaddress.ip_network("10.0.0.0/8")
PUBLIC = {
    "www.empresa.example": "203.0.113.10",
    "jornal.example": "203.0.113.80",
}
COMPANY = {
    "www.empresa.example": "10.0.0.5",
    "intranet.empresa.example": "10.0.0.5",
}


def is_company(name):
    # The dot avoids accepting "myempresa.example".
    return name == DOMAIN or name.endswith(
        "." + DOMAIN
    )


def open_site(name, split):
    if split and is_company(name):
        who, table = "company", COMPANY
    else:
        who, table = "café", PUBLIC
    ip = table.get(name)
    if ip is None:
        return f"{who}: does not exist"
    inside = ipaddress.ip_address(ip) in NETWORK
    path = "tunnel" if inside else "direct"
    return f"{who}: {ip}, {path}"


for split in (False, True):
    print("Split" if split else "Café only")
    for name in [*COMPANY, "jornal.example"]:
        print(" ", name.split(".")[0], end=" -> ")
        print(open_site(name, split))
# Café only
#   www -> café: 203.0.113.10, direct
#   intranet -> café: does not exist
#   jornal -> café: 203.0.113.80, direct
# Split
#   www -> company: 10.0.0.5, tunnel
#   intranet -> company: 10.0.0.5, tunnel
#   jornal -> café: 203.0.113.80, direct
