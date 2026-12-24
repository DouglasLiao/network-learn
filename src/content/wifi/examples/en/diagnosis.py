"""How far does your internet go?"""
import http.client
import ipaddress
import socket

OUTSIDE = "1.1.1.1"
SITE = "example.com"


def my_address():
    # UDP sends nothing to "connect"
    with socket.socket(
        socket.AF_INET, socket.SOCK_DGRAM
    ) as s:
        s.connect((OUTSIDE, 53))
        me = s.getsockname()[0]
    ip = ipaddress.ip_address(me)
    if ip.is_link_local:
        raise OSError("169.254: no DHCP")
    return "I have an address"


def reach_outside():
    socket.create_connection((OUTSIDE, 443), 3).close()
    return "there is a path"


def know_the_name():
    socket.getaddrinfo(SITE, 80)
    return "DNS answers"


def open_the_page():
    socket.setdefaulttimeout(3)
    site = http.client.HTTPConnection(SITE)
    site.request("HEAD", "/")
    status = site.getresponse().status
    if status != 200:
        raise OSError(f"got {status}: portal?")
    return "200, it is the site"


for test in (
    my_address,
    reach_outside,
    know_the_name,
    open_the_page,
):
    try:
        print("ok    ", test())
    except OSError as error:
        print("failed", test.__name__, error)
        break
