#!/usr/bin/env bash
# ============================================================
#  SUNUCU KURULUMU — SUNUCUDA çalıştırılır (root olarak), BİR KEZ
#
#  Ön koşul: Site FASTPANEL'de "Ters proxy" türünde oluşturulmuş
#  ve dosyalar yukle.sh ile gönderilmiş olmalı.
#
#  Yaptıkları: bağımlılıkları kurar, systemd servisini devreye alır,
#  nginx'in statik kökünü dist/'e çevirir (kaynak kod ifşasını önler).
#
#  Kullanım (sunucuda):
#    DOMAIN=apptmosphere.com APP_DIR=/var/www/.../apptmosphere.com \
#    SITE_KULLANICI=apptmosphere_usr APP_PORT=3003 SERVIS=apptmosphere \
#    bash kur-apptmosphere.sh
# ============================================================
set -euo pipefail

DOMAIN="${DOMAIN:-}"
APP_DIR="${APP_DIR:-}"
SITE_KULLANICI="${SITE_KULLANICI:-}"
APP_PORT="${APP_PORT:-3003}"
SERVIS="${SERVIS:-apptmosphere}"

[ -n "$DOMAIN" ]         || { echo "HATA: DOMAIN verilmedi." >&2; exit 1; }
[ -n "$APP_DIR" ]        || { echo "HATA: APP_DIR verilmedi." >&2; exit 1; }
[ -n "$SITE_KULLANICI" ] || { echo "HATA: SITE_KULLANICI verilmedi." >&2; exit 1; }
[ "$(id -u)" -eq 0 ]     || { echo "HATA: root olarak çalıştırın." >&2; exit 1; }
id "$SITE_KULLANICI" >/dev/null 2>&1 || { echo "HATA: '$SITE_KULLANICI' kullanıcısı yok. Siteyi FASTPANEL'den oluşturdunuz mu?" >&2; exit 1; }
[ -f "$APP_DIR/dist/index.html" ] || { echo "HATA: $APP_DIR/dist/index.html yok. Önce yukle.sh çalıştırın." >&2; exit 1; }
command -v node >/dev/null || { echo "HATA: node kurulu değil." >&2; exit 1; }
[ "$(node -p 'process.versions.node.split(".")[0]')" -ge 20 ] || { echo "HATA: Node 20+ gerekli." >&2; exit 1; }

# Port başka bir servis tarafından kullanılıyor mu?
if ss -ltn "sport = :$APP_PORT" | grep -q LISTEN && ! systemctl is-active --quiet "$SERVIS"; then
  echo "HATA: $APP_PORT portu başka bir süreç tarafından kullanılıyor:" >&2
  ss -ltnp "sport = :$APP_PORT" >&2
  exit 1
fi
echo "    node $(node -v) / npm $(npm -v)"

# --- 1) Dizinler ve sahiplik --------------------------------
echo "==> Dizinler hazırlanıyor"
mkdir -p "$APP_DIR/data"
chown -R "$SITE_KULLANICI:$SITE_KULLANICI" "$APP_DIR"
chmod 700 "$APP_DIR/data"   # veritabanı (içerik, form mesajları, yönetici hesabı) ve görseller

# --- 2) Bağımlılıklar ---------------------------------------
echo "==> Bağımlılıklar kuruluyor (npm ci --omit=dev)"
cd "$APP_DIR"
sudo -u "$SITE_KULLANICI" npm ci --omit=dev --no-audit --no-fund

# --- 3) systemd servisi -------------------------------------
echo "==> systemd servisi yazılıyor: $SERVIS"
cat > "/etc/systemd/system/$SERVIS.service" <<SERVISDOSYA
[Unit]
Description=Apptmosphere web sitesi ($DOMAIN)
Documentation=https://github.com/hamitdincel/apptmosphere
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=$SITE_KULLANICI
Group=$SITE_KULLANICI
WorkingDirectory=$APP_DIR
Environment=NODE_ENV=production
Environment=PORT=$APP_PORT
Environment=HOST=127.0.0.1
ExecStart=$(command -v node) server/index.js
Restart=always
RestartSec=5

# --- Güvenlik sınırlamaları ---
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=$APP_DIR/data
ProtectKernelTunables=true
ProtectControlGroups=true
RestrictSUIDSGID=true

StandardOutput=journal
StandardError=journal
SyslogIdentifier=$SERVIS

[Install]
WantedBy=multi-user.target
SERVISDOSYA

systemctl daemon-reload
systemctl enable --now "$SERVIS"
sleep 2
systemctl is-active --quiet "$SERVIS" && echo "    servis: ÇALIŞIYOR" || {
  echo "    servis: BAŞLAMADI — kayıtlar:"; journalctl -u "$SERVIS" -n 30 --no-pager; exit 1; }
curl -sS -o /dev/null -w "    http://127.0.0.1:$APP_PORT/  ->  HTTP %{http_code}\n" "http://127.0.0.1:$APP_PORT/" || true

# --- 4) nginx: statik kökü dist/'e çevir ---------------------
# FASTPANEL ters proxy şablonu .js/.txt/.xml gibi dosyaları SİTE KÖKÜNDEN
# sunar; düzeltilmezse server/index.js ve src/*.js dışarıdan okunur.
# .includes dosyasını panel ezmez.
INC=$(ls /etc/nginx/fastpanel2-sites/"$SITE_KULLANICI"/"$DOMAIN".includes 2>/dev/null || true)
if [ -z "$INC" ]; then
  echo
  echo "UYARI: /etc/nginx/fastpanel2-sites/$SITE_KULLANICI/$DOMAIN.includes bulunamadı."
  echo "       Site panelde ters proxy olarak oluşturulmamış olabilir. nginx ayarı ATLANDI."
else
  if grep -q "set \$root_path $APP_DIR/dist;" "$INC"; then
    echo "==> nginx statik kökü zaten dist/"
  else
    echo "==> nginx statik kökü dist/ olarak ayarlanıyor: $INC"
    cp -a "$INC" "$INC.yedek-$(date +%F)"
    cat >> "$INC" <<NGINX

# Statik dosyalar yalnizca dist/ altindan sunulur. Sablonun varsayilani
# site kokunu kullanir ve server/index.js, src/*.js gibi kaynak dosyalari
# herkese acik hale getirir. (Apptmosphere - $(date +%F))
set \$root_path $APP_DIR/dist;
NGINX
    if nginx -t 2>&1 | grep -q "test is successful"; then
      systemctl reload nginx && echo "    nginx yeniden yüklendi"
    else
      echo "HATA: nginx -t başarısız, değişiklik geri alınıyor" >&2
      cp -a "$INC.yedek-$(date +%F)" "$INC"
      nginx -t >&2 || true
      exit 1
    fi
  fi
fi

echo
echo "TAMAM."
echo "  Sıradaki adım: DNS A kayıtları bu sunucuyu gösterince panelden Let's Encrypt sertifikası alın."
