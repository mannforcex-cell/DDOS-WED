#!/bin/bash
# install.sh - Installation script

echo "╔════════════════════════════════════════════╗"
echo "║    QUANTUM DDoS CONTROLLER INSTALLER       ║"
echo "╚════════════════════════════════════════════╝"

# Check root
if [ "$EUID" -ne 0 ]; then 
    echo "Please run as root"
    exit 1
fi

# Install dependencies
echo "[*] Installing dependencies..."

if [ -f /etc/debian_version ]; then
    # Debian/Ubuntu
    apt-get update
    apt-get install -y build-essential curl libcurl4-openssl-dev \
                       libssl-dev php php-curl php-json apache2 \
                       libapache2-mod-php
elif [ -f /etc/redhat-release ]; then
    # CentOS/RHEL
    yum install -y gcc-c++ make curl-devel openssl-devel \
                   php php-curl php-json httpd
elif [ -f /data/data/com.termux/files/usr/bin/termux-info ]; then
    # Termux
    pkg install -y build-essential curl libcurl openssl \
                   php apache2
fi

# Compile C++ engine
echo "[*] Compiling C++ engine..."
make clean && make

# Setup web server
echo "[*] Setting up web server..."
if [ -d "/var/www/html" ]; then
    cp index.html style.css script.js /var/www/html/
    cp api.php /var/www/html/
    chmod 755 /var/www/html/api.php
    chown www-data:www-data /var/www/html/proxies.txt
    chown www-data:www-data /var/www/html/bots.json
fi

# Create systemd service
echo "[*] Creating systemd service..."
cat > /etc/systemd/system/ddos-api.service << EOF
[Unit]
Description=Quantum DDoS API
After=network.target

[Service]
ExecStart=/usr/bin/php -S 0.0.0.0:8080 -t /var/www/html
Restart=always
User=www-data

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable ddos-api
systemctl start ddos-api

echo "[+] Installation complete!"
echo "[+] Access web interface at http://localhost:8080"
echo "[+] API endpoint at http://localhost:8080/api.php"