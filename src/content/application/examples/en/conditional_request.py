"""Asks for a page; then, only if it changed."""

from http.client import HTTPConnection

SITE = "example.com"


def fetch(headers):
    """Returns the code, the date and the size."""
    connection = HTTPConnection(SITE, timeout=10)
    try:
        connection.request(
            "GET", "/", headers=headers
        )
        response = connection.getresponse()
        date = response.getheader("Last-Modified")
        return response.status, date, len(response.read())
    finally:
        connection.close()


def main():
    status, date, size = fetch({})
    print(status, size > 0)  # 200 True

    status, _, size = fetch(
        {"If-Modified-Since": date}
    )
    print(status, size)  # 304 0


if __name__ == "__main__":
    main()
