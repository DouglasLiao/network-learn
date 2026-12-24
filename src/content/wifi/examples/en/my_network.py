"""What DHCP teaches the computer."""
import ipaddress

# Address and mask, as in the ACK
ME = ipaddress.ip_interface(
    "192.168.0.100/24"
)


def path(destination):
    """Straight there or through the router?"""
    ip = ipaddress.ip_address(destination)
    if ip.is_link_local:
        return "no DHCP, local network only"
    if ip in ME.network:
        return "direct, by ARP"
    return "through the router"


def main():
    print(ME.network.broadcast_address)
    # 192.168.0.255
    for destination in (
        "192.168.0.101",
        "192.0.2.10",
        "169.254.33.77",
    ):
        print(destination, path(destination))
    # 192.168.0.101 direct, by ARP
    # 192.0.2.10 through the router
    # 169.254.33.77 no DHCP, local...


if __name__ == "__main__":
    main()
