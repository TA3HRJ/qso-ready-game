#!/bin/bash
# Yayın: docs/index.html'i sunucuya kopyalar ve canlı sayfanın özetini yerel dosyayla karşılaştırır.
# Kullanım: QSO_DEPLOY=kullanici@sunucu AUDIT/deploy.sh   (SSH anahtarıyla; parola sorulmaz)
# Önce: AUDIT/test-all.sh "not" → "hata yok". Bu betik testleri çalıştırmaz, son test kaydının özetini denetler.
set -euo pipefail
R=$(cd "$(dirname "$0")/.." && pwd); F="$R/docs/index.html"; URL=https://qsoready.aprsagent.com/; DIR=/var/www/qsoready
: "${QSO_DEPLOY:?QSO_DEPLOY=kullanici@sunucu verin}"
L=$(sha256sum "$F" | cut -d' ' -f1)
T=$(ls -t "$R"/AUDIT/tests/*.txt | head -1)
grep -q "$L" "$T" || { echo "DUR: son test kaydı ($T) bu docs/index.html'i sınamamış. Önce test-all.sh"; exit 1; }
tail -1 "$T" | grep -qx "hata yok" || { echo "DUR: son test kaydı 'hata yok' ile bitmiyor ($T)"; exit 1; }
scp -q -o BatchMode=yes "$F" "$QSO_DEPLOY:/tmp/qsoready-index.html"
ssh -o BatchMode=yes "$QSO_DEPLOY" "install -m 644 /tmp/qsoready-index.html $DIR/index.html && rm /tmp/qsoready-index.html"
C=$(curl -sS "$URL" | sha256sum | cut -d' ' -f1)
[ "$C" = "$L" ] && echo "yayında: $URL  sha256 $L" || { echo "UYARI: canlı sayfa özeti farklı ($C)"; exit 1; }
