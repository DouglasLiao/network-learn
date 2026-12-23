# Quatro pedidos (no Windows, use -n)
ping -c 4 example.com

# TTL 2: quem responde é o 2º roteador
# (no Windows, -i; no macOS, -m)
ping -c 1 -t 2 example.com

# O site está no ar, mesmo sem ping?
curl -I https://example.com
