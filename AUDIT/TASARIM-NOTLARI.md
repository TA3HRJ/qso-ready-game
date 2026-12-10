# QSO Ready — Tasarım notları (kullanıcı geri bildirimi, 2026-12-07)

Durum: NOT ALINDI, HENÜZ UYGULANMADI. Bunlar P5'ten sonra ya da bir "arayüz devrimi" turunda ele alınacak.
P5 sırasında bunları kapatacak, zorlaştıracak bir yapı kurulmamalı (bkz. "Esneklik kuralları").

## Geri bildirim
1. Tasarım düzeldi ama hâlâ karmaşık.
2. Kablo sayısı arttıkça neyin nereye bağlı olduğu seçilemiyor / okunamıyor.
3. Oyun dünyasındaki ödüllendirici (dopaminerjik) geri bildirimler yok.
4. Güç düğmelerinde basılı tutma süresi gerçekçi, ama "doğru yere mi basıyorum?" belirsizliği var.
5. Bunlarla devam edilebilir; ancak tasarım ileride düzeltmelere esnek kalmalı, devrimsel arayüz değişikliklerine kapı aralık bırakılmalı.

## Olası çözüm yönleri (karar verilmedi, kullanıcı onayı gerekir)
- Kablolar (2): her kabloya ayırt edici renk/etiket; bir uca ya da cihaza dokununca o kablonun tüm yolu vurgulanır, diğerleri soluklaşır; "bağlantı listesi" görünümü (A → B tablo); şema/grafik görünümü (cihazlar kutu, kablolar düz çizgi); kablo yollarını kanallara toplamak.
- Ödül (3): fiş takılınca "klik" animasyonu ve kısa ses (kapatılabilir), lambaların yanma animasyonu, adım tamamlanınca kutlama, telefonda titreşim (navigator.vibrate), seri/rozet, günlük görevde kişisel rekor.
- Basılı tutma (4): basılırken tuşun etrafında dolan ilerleme halkası; basılı durum görseli; tuş üstünde "basılı tut · 2 sn" etiketi; yanlış yere basınca "burası tuş değil" yerine en yakın tuşu kısa parlatmak (ipucu kuralını bozmadan: yalnız "tuş burada" der, hangisinin doğru olduğunu söylemez).
- Karmaşıklık (1): ilerleyen görevlerde tek seferde gösterilen cihaz sayısını azaltmak, yakınlaştırma (zoom) / odak modu, mobilde tek cihaz kartı.

## Esneklik kuralları (P5 ve sonrası için bağlayıcı)
- Oyun mantığı ile çizim ayrı kalır: kurallar `ev()`, `settle()`, `drop()`, `act()`, `pcSet()`, `pcAct()`, `MISSIONS`, `FAULTS` içinde; çizim fonksiyonları (`draw*`, `render*`) yalnız `S` ve `E`'yi okur, durum değiştirmez. Yeni kural çizim kodunun içine yazılmaz.
- Girdi sözleşmesi sabittir: `data-drag` / `data-act` / `data-tgt` / `data-pc` kimlikleri (ör. `dev:psu10`, `end:ftdc.1`, `sock:psu25.pos`) testlerin ve ileride başka bir arayüzün (şema görünümü, liste görünümü) dayandığı API'dir. Yeniden adlandırılmaz; yeni öğeler aynı biçimde eklenir.
- Tüm oyuncu eylemleri tek yoldan geçer (`drop`/`act`/`pcSet`/`pcAct` → `settle` → `render`). Böylece ses, animasyon, titreşim gibi geri bildirimler ileride tek noktadan (olay kancası) eklenebilir. Yeni bir eylem bu yolu atlamaz.
- Mesajlar anahtar + parametre olarak üretilir (`say(k, o, kind)`), metin TR/EN sözlüklerindedir; `kind` (ok/bad/'' …) ileride görsel/sesli geri bildirimin türünü belirler.
- Konum/yerleşim (`o.slots`, `G.socks`, `G.tray`) hesapları tek yerde kalır; yeni bir görünüm (şema, liste) aynı durumu farklı yerleşimle çizebilmelidir.
- Kayıt biçimi (`localStorage` anahtarı `qsor-p4`) değişirse sürüm alanı ve geçiş (migration) eklenir; eski kayıt sessizce bozulmaz.
- Katalog (ShackVault) tek gerçek kaynaktır; oyuna değer gömülmez, `build.py` ile gelir.
