#!/usr/bin/env python3
import paramiko
import time

# Server credentials
host = "104.248.245.221"
user = "root"
password = "p@sswordPunish77x"

# Connect to server
ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect(host, username=user, password=password, timeout=10)

print("[*] Connected to server")

# Commands to execute
commands = [
    "apt-get update",
    "apt-get install -y nginx certbot python3-certbot-nginx",
    "systemctl start nginx",
    "systemctl enable nginx",
]

for cmd in commands:
    print(f"[*] Running: {cmd}")
    stdin, stdout, stderr = ssh.exec_command(cmd)
    output = stdout.read().decode()
    error = stderr.read().decode()
    if error:
        print(f"[!] Error: {error[:200]}")
    else:
        print(f"[+] Done")
    time.sleep(2)

ssh.close()
print("[+] Server setup complete")
