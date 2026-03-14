FROM mysql:8.0

RUN microdnf install -y \
    cronie \
    curl \
    gzip \
    unzip \
    && microdnf clean all

# Installer rclone
RUN curl -O https://downloads.rclone.org/rclone-current-linux-amd64.zip && \
    unzip rclone-current-linux-amd64.zip && \
    cp rclone-*-linux-amd64/rclone /usr/local/bin/ && \
    chmod +x /usr/local/bin/rclone && \
    rm -rf rclone-*

COPY backup.sh /backup.sh
RUN chmod +x /backup.sh

RUN cat > /etc/cron.d/mysql-backup << 'EOF'
SHELL=/bin/bash
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
* * * * * root source /backup.env && /backup.sh >> /backups/backup.log 2>&1
EOF

RUN chmod 0644 /etc/cron.d/mysql-backup

COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh
CMD ["/entrypoint.sh"]
