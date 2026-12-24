# Four requests (on Windows, use -n)
ping -c 4 example.com

# TTL 2: the 2nd router is the one to answer
# (on Windows, -i; on macOS, -m)
ping -c 1 -t 2 example.com

# Is the site up, even without ping?
curl -I https://example.com
