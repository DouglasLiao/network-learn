const HTTP_VIEW = `203.0.113.20 → 192.0.2.10, porta 80

POST /entrar HTTP/1.1
Host: loja.example
Content-Type: application/x-www-form-urlencoded
Content-Length: 26

usuario=ana&senha=girassol`

/** The same request as a TLS 1.3 record, sealed with AES-128-GCM and a random key. First 80 of 162 bytes. */
const HTTPS_VIEW = `203.0.113.20 → 192.0.2.10, porta 443
Nome do site: loja.example

17 03 03 00 9d 52 0d c7 54 6a b4 79 9f d0 56 3f
19 0a 6b 82 fe a5 1d 12 ec b1 9c 24 c2 66 7f 86
92 ea 51 12 7c 3c d9 93 94 28 55 a7 64 8c 1a 27
9b 8a 6f 3f c5 26 df 27 08 94 b5 6e d7 33 de 4a
3f 60 0b fc 0c cf fe 39 95 e5 dc ff a2 01 69 e0 …`

/** What someone in the middle of the way can read from the visitor's login. */
export default function SpyView({ encrypted }: { encrypted: boolean }) {
  return (
    <>
      <h2 className="font-display text-lg font-semibold">O que o espião lê no login</h2>
      <pre
        tabIndex={0}
        role="region"
        aria-label="Pacote visto pelo espião"
        className="mt-2 h-38 overflow-auto bg-night p-2 font-mono text-xs leading-4"
      >
        {encrypted ? HTTPS_VIEW : HTTP_VIEW}
      </pre>
      <p aria-live="polite" className="mt-2 text-sm text-ink-soft">
        {encrypted
          ? "Ele ainda sabe quem fala com quem, mas não o que dizem."
          : "O HTTP viaja em texto puro. A senha está na última linha."}
      </p>
    </>
  )
}
