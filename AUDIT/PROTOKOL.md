# Denetim (audit) protokolü

Amaç: daha hızlı/ucuz bir modelle yapılan işin, sonra daha güçlü bir modelle satır satır denetlenebilmesi.

## Kayıt yerleri
- `scratchpad/` kökü bir yerel git deposudur (uzak sunucu yok, push yok). İzlenenler: `qsoready/`, `shackvault/`, `p4/`, `p5/`, `AUDIT/` (PNG'ler hariç).
- `AUDIT/LOG.md`: her iş adımı için bir kayıt (şablon aşağıda). En yeni kayıt en altta.
- `AUDIT/tests/<UTC-zaman>.txt`: `AUDIT/test-all.sh "not"` çıktısı; yayınlanan dosyanın sha256'sı dahil.
- `AUDIT/TASARIM-NOTLARI.md`: kullanıcının tasarım geri bildirimi ve esneklik kuralları.
- Claude Code oturum dökümü: `/root/.claude/projects/-home-user/*.jsonl` (konteyner kapanınca kaybolur).

## Her değişiklikte
1. Değişiklik öncesi temiz çalışma ağacı (`git status` boş) olmalı.
2. Kod değişikliği yalnız `qsoready/src/*` ve gerekiyorsa `shackvault` üzerinden; yamalar `p5/patchN.py` gibi dosyada saklanır.
3. Katalog (ShackVault) değişikliği kullanıcı onayı olmadan yapılmaz; onay LOG'a yazılır. Kaynak (doküman, sayfa no) her değere eklenir.
4. `AUDIT/test-all.sh "ne değişti"` çalıştırılır; "hata yok" görülmeden yayın yapılmaz.
5. `git add -A && git commit` — mesaj: kısa başlık + ne/neden + test dosyası adı.
6. Yayın yapıldıysa sürüm numarası ve version id LOG'a ve commit mesajına yazılır.
7. LOG.md'ye kayıt eklenir ve commit edilir.

## LOG kaydı şablonu
```
## <UTC tarih-saat> · <kısa başlık>
- Model: <oturumdaki model>  · İstek: <kullanıcının sözü, kısaca>
- Değişen dosyalar: …
- Neden / karar: …  (alternatif varsa neden seçilmedi)
- Kaynak (doküman, sayfa): …
- Test: AUDIT/tests/<dosya>.txt → sonuç
- Yayın: sürüm N, version id … (yoksa "yayın yok")
- Commit: <kısa hash>
- Açık soru / risk / denetimde bakılacak yer: …
```

## Sabit kurallar (özet)
- Kullanıcıya test yaptırılmaz; her şey otomatik test edilir.
- Olgular ilgili programın/cihazın dokümantasyonundan bulunur; uydurma değer yok, bulunamayan "doğrulanmadı" diye işaretlenir.
- Seçimler serbest; ipucu doğru parçayı söylemez, yalnız parça türünü işaret eder.
- Defter'e parola, lisans anahtarı, API anahtarı yazılmaz; adresler sembolle (‹PC›, ‹ROUTER› …).
- Yayın her zaman aynı dosya yolundan: `scratchpad/qsoready/qso-ready.html` (URL: https://qsoready.aprsagent.com), `capabilities: {downloads: true}` korunur.
- Artifact silinmez. Yanıt dili Türkçe.
