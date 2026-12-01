#!/usr/bin/env bash
# ============================================================
#  YÜKLEME — KENDİ BİLGİSAYARINIZDA çalıştırılır
#  Siteyi derler, sunucuya gönderir, bağımlılıkları günceller
#  ve servisi yeniden başlatır.
#
#  Kullanım:  bash deploy/yukle.sh --deneme   (önce bu: hiçbir şey yazmaz)
#             bash deploy/yukle.sh            (gerçek yükleme)
#
#  ÖNEMLİ: --deneme çıktısındaki "deleting ..." satırlarını okuyun.
#  Beklenmeyen bir silme varsa gerçek yüklemeyi YAPMAYIN.
# ============================================================
set -euo pipefail

BETIK_DIZIN="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJE_KOK="$(dirname "$BETIK_DIZIN")"
if [ ! -f "$BETIK_DIZIN/ayarlar.env" ]; then
  echo "HATA: deploy/ayarlar.env yok. Şablonu kopyalayıp doldurun:" >&2
  echo "      cp deploy/ayarlar.env.ornek deploy/ayarlar.env" >&2
  exit 1
fi
source "$BETIK_DIZIN/ayarlar.env"

if [ "$APP_DIR" = "DOKUMAN_KOKU_YAZIN" ] || [ "$SITE_KULLANICI" = "SITE_KULLANICISI_YAZIN" ] || [ "$SUNUCU_IP" = "SUNUCU_IP_YAZIN" ]; then
  echo "HATA: deploy/ayarlar.env içindeki SUNUCU_IP, APP_DIR ve SITE_KULLANICI doldurulmamış." >&2
  echo "      FASTPANEL'de siteyi oluşturup doküman kökünü ve site kullanıcısını yazın." >&2
  exit 1
fi

HEDEF="$SSH_KULLANICI@$SUNUCU_IP"
SSH_KOMUT="ssh -p $SSH_PORT"

# macOS bash 3.2: "set -u" altında boş dizi genişletmesi hata verir.
RSYNC_EK=""
DENEME=0
if [ "${1:-}" = "--deneme" ]; then
  RSYNC_EK="--dry-run --verbose"
  DENEME=1
  echo ">>> DENEME MODU — sunucuya hiçbir şey yazılmayacak"
fi

# --- 1) Derleme (yerelde) -----------------------------------
# dist/ (tarayıcı dosyaları + panel) ve dist-ssr/ (sunucuda sayfa üretimi) oluşur.
# Canonical, sitemap ve yapısal veri SITE_URL'yi kullanır.
SITE_URL="${SITE_URL:-https://www.$DOMAIN}"
echo "==> Derleniyor (SITE_URL=$SITE_URL)"
( cd "$PROJE_KOK" && SITE_URL="$SITE_URL" npm run build --silent )
[ -f "$PROJE_KOK/dist-ssr/entry-server.js" ] && [ -f "$PROJE_KOK/dist/admin.html" ] \
  || { echo "HATA: derleme eksik (dist-ssr/entry-server.js veya dist/admin.html yok)." >&2; exit 1; }
grep -q "$SITE_URL" "$PROJE_KOK/dist-ssr/entry-server.js" \
  || { echo "HATA: derlemede site adresi $SITE_URL değil." >&2; exit 1; }

# --- 2) Gönderim --------------------------------------------
echo "==> Yükleniyor: $HEDEF:$APP_DIR  (port $SSH_PORT)"

# ÇALIŞMA VERİSİ KORUMASI
# --exclude edilen yollar hem gönderilmez hem de --delete ile SİLİNMEZ
# (--delete-excluded ASLA kullanılmamalı).
#   /data/         veritabanı (site.db: tüm içerik, form mesajları, yönetici hesabı)
#                  ve panelden yüklenen görseller (uploads/) — başındaki / önemli:
#                  yalnızca kökteki data/ hariç tutulur (iç içe data/ klasörleri gider)
#   node_modules/  sunucuda npm ci ile kurulur
#   .env           sunucuya özel ayarlar (varsa)
/usr/bin/rsync -az --delete --human-readable \
  $RSYNC_EK \
  -e "$SSH_KOMUT" \
  --exclude '.git/' \
  --exclude '.gitignore' \
  --exclude 'deploy/' \
  --exclude 'node_modules/' \
  --exclude '/data/' \
  --exclude '.env' \
  --exclude '.env.*' \
  --exclude '.well-known/' \
  --exclude '.DS_Store' \
  --exclude '*.log' \
  "$PROJE_KOK/" "$HEDEF:$APP_DIR/"

if [ "$DENEME" -eq 1 ]; then
  echo
  echo "DENEME bitti. 'deleting' satırlarını kontrol edin; sorun yoksa parametresiz çalıştırın."
  exit 0
fi

# --- 3) İlk kurulum mu, güncelleme mi? ----------------------
if ! $SSH_KOMUT "$HEDEF" "systemctl list-unit-files '$SERVIS.service' --no-legend 2>/dev/null | grep -q ." ; then
  echo "==> Kurulum betiği sunucuya kopyalanıyor"
  scp -P "$SSH_PORT" -q "$BETIK_DIZIN/kur.sh" "$HEDEF:/root/kur-apptmosphere.sh"
  echo
  echo "Dosyalar yüklendi. Servis henüz kurulu değil — İLK KURULUM adımı:"
  echo
  echo "  ssh -p $SSH_PORT $HEDEF \\"
  echo "    'DOMAIN=$DOMAIN APP_DIR=$APP_DIR SITE_KULLANICI=$SITE_KULLANICI \\"
  echo "     APP_PORT=$APP_PORT SERVIS=$SERVIS bash /root/kur-apptmosphere.sh'"
  exit 0
fi

echo "==> Bağımlılıklar güncelleniyor ve servis yeniden başlatılıyor"
$SSH_KOMUT "$HEDEF" "
  set -e
  cd '$APP_DIR'
  chown -R '$SITE_KULLANICI:$SITE_KULLANICI' '$APP_DIR'
  chmod 700 '$APP_DIR/data' 2>/dev/null || true
  sudo -u '$SITE_KULLANICI' npm ci --omit=dev --no-audit --no-fund
  systemctl restart '$SERVIS'
  sleep 2
  systemctl is-active '$SERVIS' >/dev/null && echo '    servis: ÇALIŞIYOR' || {
    echo '    servis: BAŞLAMADI'; journalctl -u '$SERVIS' -n 30 --no-pager; exit 1; }
  curl -sS -o /dev/null -w '    yerel test: HTTP %{http_code}\n' 'http://127.0.0.1:$APP_PORT/'
"

echo
echo "TAMAM. Yükleme bitti."
echo "  Site : $SITE_URL/"
echo "  Panel: $SITE_URL/yonetim"
echo
echo "Yönetici hesabı yoksa / şifre unutulduysa (yeni şifre bir kez gösterilir):"
echo "  ssh -p $SSH_PORT $HEDEF \\"
echo "    'cd $APP_DIR && sudo -u $SITE_KULLANICI NODE_ENV=production node server/yonetici.js admin'"
