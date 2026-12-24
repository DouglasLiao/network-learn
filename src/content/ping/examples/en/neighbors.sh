# The table now
ip neigh          # Linux
arp -a            # Windows and macOS

# The router's MAC shows up after
# a ping to anywhere outside
ping -c 1 example.com
ip neigh show default

# An IP on your network that nobody uses
# (replace it with the start of your address)
ping -c 3 192.168.0.99
