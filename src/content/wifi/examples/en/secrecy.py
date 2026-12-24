"""Why a WPA3 recording does not open."""
import hashlib
import hmac
import secrets

P = 9223372036854771239  # a small prime
Q = (P - 1) // 2


def key(*parts):
    text = repr(parts).encode()
    return hashlib.sha256(text).hexdigest()[:8]


def wpa2(password, numbers):
    """Only the password and what was heard."""
    network = hashlib.pbkdf2_hmac(
        "sha1", password, b"Home", 4096, 32
    )
    return hmac.digest(
        network, numbers, "sha1"
    ).hex()[:8]


password = b"trail-cloud-7-giraffe"
air = secrets.token_bytes(64)
print(wpa2(password, air) == wpa2(password, air))
# True: Eve repeats it and opens everything

# WPA3: each side has a secret of its own
digest = hashlib.sha256(password).digest()
base = pow(int.from_bytes(digest), 2, P)


def commit():
    secret = secrets.randbelow(Q - 2) + 2
    mask = secrets.randbelow(Q - 2) + 2
    total = (secret + mask) % Q
    return secret, total, pow(base, -mask, P)


def shared(secret, total, element):
    point = pow(base, total, P) * element
    return key(pow(point, secret, P))


a, total_a, elem_a = commit()
b, total_b, elem_b = commit()
you = shared(a, total_b, elem_b)
router = shared(b, total_a, elem_a)
print(you == router)  # True

# Eve has the password and the sums, not "a"
eve = shared(total_a, total_b, elem_b)
print(eve == you)  # False
