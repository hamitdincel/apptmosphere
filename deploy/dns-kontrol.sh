#!/usr/bin/env bash
# ============================================================
#  DNS DURUM KONTROLÜ — kendi bilgisayarınızda çalıştırın
#  Alan adının sunucuya bakıp bakmadığını gösterir.
#
#  Kullanım:  bash deploy/dns-kontrol.sh
# ============================================================
set -uo pipefail

BETIK_DIZIN="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
if [ ! -f "$BETIK_DIZIN/ayarlar.env" ]; then
  echo "HATA: deploy/ayarlar.env yok. Şablonu kopyalayıp doldurun:" >&2
  echo "      cp deploy/ayarlar.env.ornek deploy/ayarlar.env" >&2
  exit 1
fi
source "$BETIK_DIZIN/ayarlar.env"

echo "== Nameserver (whois)"
whois "$DOMAIN" 2>/dev/null | grep -i "name server" | sort -u | sed 's/^/   /'

echo "== Nameserver (DNS)"
dig +short NS "$DOMAIN" @1.1.1.1 | sed 's/^/   /'

TAMAM=1
for ad in "$DOMAIN" "www.$DOMAIN"; do
  for cozucu in 1.1.1.1 8.8.8.8; do
    sonuc=$(dig +short A "$ad" @"$cozucu" | tail -n1)
    if [ "$sonuc" = "$SUNUCU_IP" ]; then isaret="✓"; else isaret="✗"; TAMAM=0; fi
    printf "   %s %-24s @%-8s → %s\n" "$isaret" "$ad" "$cozucu" "${sonuc:-(kayıt yok)}"
  done
done

echo
if [ "$TAMAM" -eq 1 ]; then
  echo "DNS hazır. FASTPANEL'den Let's Encrypt sertifikası alabilirsiniz."
else
  echo "DNS henüz $SUNUCU_IP'yi göstermiyor. Kayıt yeni değiştiyse yayılmasını bekleyin (genellikle 1–4 saat)."
fi
