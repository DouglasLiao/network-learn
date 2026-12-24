curl -s -o /dev/null -w '
DNS:  %{time_namelookup}
TCP:  %{time_connect}
TLS:  %{time_appconnect}
HTTP: %{time_total}
' https://www.python.org
