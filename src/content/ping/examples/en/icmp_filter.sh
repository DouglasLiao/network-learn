# eth0 is the internet side

# Warnings that the network needs: let in
iptables -A FORWARD -i eth0 -p icmp \
  --icmp-type fragmentation-needed -j ACCEPT
iptables -A FORWARD -i eth0 -p icmp \
  --icmp-type destination-unreachable \
  -m conntrack --ctstate RELATED -j ACCEPT
iptables -A FORWARD -i eth0 -p icmp \
  --icmp-type time-exceeded -j ACCEPT
iptables -A FORWARD -i eth0 -p icmp \
  --icmp-type echo-reply -j ACCEPT

# Echo requests: let in with a limit
iptables -A FORWARD -i eth0 -p icmp \
  --icmp-type echo-request -m limit \
  --limit 10/second --limit-burst 5 -j ACCEPT

# All other ICMP stays out
iptables -A FORWARD -i eth0 -p icmp -j DROP
