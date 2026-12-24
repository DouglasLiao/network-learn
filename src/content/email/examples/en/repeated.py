"""The server stores the message, then drops."""
import smtplib
import socketserver
import threading

MAILBOX = []


class Mail(socketserver.StreamRequestHandler):
    def say(self, line):
        self.wfile.write(f"{line}\r\n".encode())

    def handle(self):
        self.say("220 correio.loja.example")
        for line in self.rfile:
            cmd = line.strip().lower()
            if cmd == b"data":
                self.say("354 Go ahead")
                for text in self.rfile:
                    if text == b".\r\n":
                        break
                MAILBOX.append("Hi!")
                if len(MAILBOX) == 1:
                    return  # drops without saying 250
            if cmd == b"quit":
                return self.say("221 Bye")
            self.say("250 OK")


def attempt(address):
    with smtplib.SMTP(
        *address, local_hostname="casa.example"
    ) as client:
        client.sendmail(
            "ana@casa.example",
            "bia@loja.example",
            "Message-ID: <1@casa>\r\n\r\nHi!",
        )


def main():
    home = ("127.0.0.1", 0)
    with socketserver.TCPServer(home, Mail) as s:
        threading.Thread(
            target=s.serve_forever, daemon=True
        ).start()
        for turn in (1, 2):
            try:
                attempt(s.server_address)
                print(turn, "delivered")
            except smtplib.SMTPServerDisconnected:
                print(turn, "dropped, stays in queue")
        s.shutdown()
    print("In Bia's mailbox:", len(MAILBOX))
    # 1 dropped, stays in queue
    # 2 delivered
    # In Bia's mailbox: 2


if __name__ == "__main__":
    main()
