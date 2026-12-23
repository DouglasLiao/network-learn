"""O que vai depois do DATA."""
from email.message import EmailMessage


def monta():
    carta = EmailMessage()
    carta["From"] = "ana@casa.example"
    carta["To"] = "bia@loja.example"
    carta["Subject"] = "Oi!"
    carta.set_content("Segue o arquivo.")
    carta.add_attachment(
        b"\x00\x01\x02\xff",
        maintype="application",
        subtype="octet-stream",
        filename="dados.bin",
    )
    return carta


def main():
    for parte in monta().walk():
        print(parte.get_content_type())
    # multipart/mixed
    # text/plain
    # application/octet-stream

    anexo = list(monta().iter_attachments())[0]
    print(anexo.get_payload().strip())
    # AAEC/w==


if __name__ == "__main__":
    main()
