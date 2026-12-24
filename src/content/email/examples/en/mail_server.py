"""A minimal SMTP server and someone talking to it."""
import smtplib
import socketserver
import threading


class Mail(socketserver.StreamRequestHandler):
    def say(self, line):
        print("S:", line)
        self.wfile.write(f"{line}\r\n".encode())

    def handle(self):
        self.say("220 correio.loja.example")
        while line := self.rfile.readline():
            text = line.decode().strip().lower()
            print("C:", text)
            if text == "data":
                self.say("354 Go ahead")
                self.receive()
            elif text == "quit":
                return self.say("221 Bye")
            elif "bai@" in text:
                self.say("550 No such mailbox")
            else:
                self.say("250 OK")

    def receive(self):
        while self.rfile.readline() != b".\r\n":
            pass
        self.say("250 Stored")


def main():
    home = ("127.0.0.1", 0)
    with socketserver.TCPServer(home, Mail) as s:
        threading.Thread(
            target=s.serve_forever, daemon=True
        ).start()
        with smtplib.SMTP(
            *s.server_address,
            local_hostname="casa.example",
        ) as client:
            client.sendmail(
                "ana@casa.example",
                "bia@loja.example",
                "Subject: Hi!\r\n\r\nHow are you?",
            )
        s.shutdown()
    # S: 220 correio.loja.example
    # C: ehlo casa.example
    # S: 250 OK
    # C: mail from:<ana@casa.example>
    # S: 250 OK
    # C: rcpt to:<bia@loja.example>
    # S: 250 OK
    # C: data
    # S: 354 Go ahead
    # S: 250 Stored
    # C: quit
    # S: 221 Bye


if __name__ == "__main__":
    main()
