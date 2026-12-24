# eth0 é o lado da internet

# Avisos de que a rede precisa: entram
iptables -A FORWARD -i eth0 -p icmp \
  --icmp-type fragmentation-needed -j ACCEPT
iptables -A FORWARD -i eth0 -p icmp \
  --icmp-type destination-unreachable \
  -m conntrack --ctstate RELATED -j ACCEPT
iptables -A FORWARD -i eth0 -p icmp \
  --icmp-type time-exceeded -j ACCEPT
iptables -A FORWARD -i eth0 -p icmp \
  --icmp-type echo-reply -j ACCEPT

# Pedidos de eco: entram com limite
iptables -A FORWARD -i eth0 -p icmp \
  --icmp-type echo-request -m limit \
  --limit 10/second --limit-burst 5 -j ACCEPT

# Todo o resto do ICMP fica de fora
iptables -A FORWARD -i eth0 -p icmp -j DROP
