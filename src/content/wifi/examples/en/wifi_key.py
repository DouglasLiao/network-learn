"""From the password to the Wi-Fi key (WPA2)."""
import hashlib
import time

NETWORK = "Home"
ROUNDS = 4096


def network_key(password, network=NETWORK):
    return hashlib.pbkdf2_hmac(
        "sha1",
        password.encode(),
        network.encode(),
        ROUNDS,
        32,
    )


def main():
    key = network_key("sun12345")
    print(key.hex()[:12])
    # 3659c624bdcd, as in the simulator

    # The network name is part of it
    other = network_key(
        "sun12345", "Neighbor"
    )
    print(key == other)  # False

    start = time.perf_counter()
    for i in range(100):
        network_key(f"attempt{i}")
    spent = time.perf_counter() - start
    print(f"{100 / spent:.0f} per second")


if __name__ == "__main__":
    main()
