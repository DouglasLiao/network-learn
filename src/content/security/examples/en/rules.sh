ufw default deny incoming
ufw allow 443/tcp
ufw allow from 198.51.100.7 to any port 22 proto tcp
ufw enable
