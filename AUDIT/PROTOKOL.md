# Denetim (audit) protokolü

Amaç: daha hızlı/ucuz bir modelle yapılan işin, sonra daha güçlü bir modelle satır satır denetlenebilmesi.

## Kayıt yerleri
- Depo: github.com/TA3HRJ/qso-ready-game (dal `main`). İzlenenler `.gitignore`'da: `qsoready/`, `shackvault/`, `p4/`–`p6/`, `AUDIT/`, `docs/`, README/LICENSE/CONTRIBUTING (PNG'ler hariç). 2026-12-10 öncesi geçmiş eski gizli `qso-ready` deposunda.
- `AUDIT/LOG.md`: her iş adımı için bir kayıt (şablon aşağıda). En yeni kayıt en altta.
- `AUDIT/tests/<UTC-zaman>.txt`: `AUDIT/test-all.sh "not"` çıktısı; yayınlanan dosyanın sha256'sı dahil.
- `AUDIT/TASARIM-NOTLARI.md`: kullanıcının tasarım geri bildirimi ve esneklik kuralları.
- `AUDIT/deploy.sh`: yayın (aşağıda). Claude Code oturum dökümleri yerel makinede, depoda değil.

## Her değişiklikte
1. Değişiklik öncesi temiz çalışma ağacı (`git status` boş) olmalı.
2. Kod değişikliği yalnız `qsoready/src/*` ve gerekiyorsa `shackvault` üzerinden; yamalar `p5/patchN.py` gibi dosyada saklanır.
3. Katalog (ShackVault) değişikliği kullanıcı onayı olmadan yapılmaz; onay LOG'a yazılır. Kaynak (doküman, sayfa no) her değere eklenir.
4. `AUDIT/test-all.sh "ne değişti"` çalıştırılır; "hata yok" görülmeden yayın yapılmaz.
5. `git add -A && git commit` — mesaj: kısa başlık + ne/neden + test dosyası adı. Yazar: TA3HX <136229226+TA3HRJ@users.noreply.github.com>.
6. Yayın: `QSO_DEPLOY=kullanici@sunucu AUDIT/deploy.sh` (son test kaydı bu docs/index.html'i sınamış ve "hata yok" ile bitmiş olmalı; canlı sayfanın özeti karşılaştırılır). `git push` siteyi güncellemez. Sürüm numarası LOG'a yazılır.
7. LOG.md'ye kayıt eklenir ve commit edilir.

## LOG kaydı şablonu
```
## <UTC tarih-saat> · <kısa başlık>
- Model: <oturumdaki model>  · İstek: <kullanıcının sözü, kısaca>
- Değişen dosyalar: …
- Neden / karar: …  (alternatif varsa neden seçilmedi)
- Kaynak (doküman, sayfa): …
- Test: AUDIT/tests/<dosya>.txt → sonuç
- Yayın: sürüm N, canlı sha256 … (yoksa "yayın yok")
- Commit: <kısa hash>
- Açık soru / risk / denetimde bakılacak yer: …
```

## Sabit kurallar (özet)
- Kullanıcıya test yaptırılmaz; her şey otomatik test edilir.
- Olgular ilgili programın/cihazın dokümantasyonundan bulunur; uydurma değer yok, bulunamayan "doğrulanmadı" diye işaretlenir.
- Seçimler serbest; ipucu doğru parçayı söylemez, yalnız parça türünü işaret eder.
- Defter'e parola, lisans anahtarı, API anahtarı yazılmaz; adresler sembolle (‹PC›, ‹ROUTER› …).
- Yayınlanan dosya `docs/index.html` (build.py yazar, tam HTML belgesi, yazı tipleri gömülü, dış istek yok); adres https://qsoready.aprsagent.com (VPS, Apache `qsoready.conf`, `/var/www/qsoready`). Eski Claude artifact'ı (sürüm 34) ikincil kopyadır, silinmez.
- Operatör adı her yerde TA3HX; GitHub adresleri TA3HRJ kalır. Yanıt dili Türkçe.
