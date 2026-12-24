# A tabela agora
ip neigh          # Linux
arp -a            # Windows e macOS

# O MAC do roteador aparece depois de
# um ping para qualquer lugar de fora
ping -c 1 example.com
ip neigh show default

# Um IP da sua rede que ninguém usa
# (troque pelo começo do seu endereço)
ping -c 3 192.168.0.99
