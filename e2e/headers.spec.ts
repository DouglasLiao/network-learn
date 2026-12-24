import { expect, test } from "./fixtures"

for (const path of ["/", "/licoes/rede", "/nao-existe", "/images/icon.svg"]) {
  test(`${path} responde com os cabeçalhos de segurança`, async ({ request }) => {
    const headers = (await request.get(path)).headers()

    expect(headers["content-security-policy"]).toContain("default-src 'self'")
    expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'")
    expect(headers["content-security-policy"]).not.toContain("unsafe-eval")
    expect(headers["x-frame-options"]).toBe("DENY")
    expect(headers["x-content-type-options"]).toBe("nosniff")
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin")
    expect(headers["permissions-policy"]).toContain("camera=()")
    expect(headers["x-powered-by"]).toBeUndefined()
  })
}
