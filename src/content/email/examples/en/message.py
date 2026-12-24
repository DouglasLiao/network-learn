"""What goes after DATA."""
from email.message import EmailMessage


def build():
    letter = EmailMessage()
    letter["From"] = "ana@casa.example"
    letter["To"] = "bia@loja.example"
    letter["Subject"] = "Hi!"
    letter.set_content("Here is the file.")
    letter.add_attachment(
        b"\x00\x01\x02\xff",
        maintype="application",
        subtype="octet-stream",
        filename="data.bin",
    )
    return letter


def main():
    for part in build().walk():
        print(part.get_content_type())
    # multipart/mixed
    # text/plain
    # application/octet-stream

    attachment = list(build().iter_attachments())[0]
    print(attachment.get_payload().strip())
    # AAEC/w==


if __name__ == "__main__":
    main()
