#!/bin/sh
set -eu
if [ "${RENEWED_LINEAGE:-}" = /etc/letsencrypt/live/stage.katka-katka.ru ]; then
    /usr/sbin/nginx -t
    /usr/bin/systemctl reload nginx
fi
