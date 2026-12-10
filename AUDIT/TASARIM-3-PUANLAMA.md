# Tasarım 3 — karmaşıklığı azaltma: 4 seçenek, davranışsal puanlama

Tarih: 2026-12-07. Not: puanlar HCI ilkelerine dayanan benim yargımdır, kullanıcı testi değildir. Sonuç denemelerle gözden geçirilir.

## Seçenekler

- **1. Yakınlaştırma / elle odak**: Bir cihaza dokununca sahne o cihaza yaklaşır, gerisi kenara çekilir. (Tasarım notlarındaki seçenek)
- **2. Mobilde tek cihaz kartı**: Telefonda aynı anda tek cihaz, yanlara kaydırarak geçiş. (Tasarım notlarındaki seçenek)
- **3. Otomatik adım ışığı**: Kontrol eklemeden: o adımın ilgilendirdiği cihazlar parlak kalır, ilgisizler sakinleşir (soluk). Mevcut ipucu verisini kullanır; hiçbir şey kilitlenmez. (YENİ)
- **4. Şema görünümü**: Gerçekçi masa ile sade bağlantı şeması arasında geçiş: kutular ve düz çizgiler. (YENİ)

## Ölçütler ve ağırlıklar (1–5 puan; 5 en iyi)

- **K1** (ağırlık 3): Bilişsel yük azaltma (Miller 7±2, Hick yasası, görsel arama süresi)
- **K2** (ağırlık 3): Varsayılan olarak fark edilme (varsayılan etkisi: insanlar isteğe bağlı modları nadiren açar)
- **K3** (ağırlık 2): Serbest seçim ve "ipucu yok" kuralına uyum (hatayla öğrenme korunur)
- **K4** (ağırlık 2): Dokunmatik ergonomi (Fitts yasası, başparmak erişimi, yanlış dokunma)
- **K5** (ağırlık 2): Uygulama maliyeti ve regresyon riski (5 = ucuz ve güvenli)
- **K6** (ağırlık 1): Esneklik: ileride devrimsel arayüze kapıyı açık bırakma

## Puan tablosu

| Seçenek | K1 | K2 | K3 | K4 | K5 | K6 | Toplam / 65 |
|---|---|---|---|---|---|---|---|
| 1. Yakınlaştırma / elle odak | 3 | 2 | 5 | 3 | 3 | 3 | **40** |
| 2. Mobilde tek cihaz kartı | 4 | 4 | 3 | 4 | 2 | 2 | **44** |
| 3. Otomatik adım ışığı | 4 | 5 | 4 | 5 | 4 | 4 | **57** |
| 4. Şema görünümü | 3 | 2 | 5 | 3 | 2 | 5 | **40** |

## Sonuç: seçenek 3 — Otomatik adım ışığı (57/65)

**Gerekçe (insan davranışı):**
- İnsanlar ek bir mod ya da düğmeyi çoğunlukla açmaz (varsayılan etkisi). 1 ve 4 kullanıcının harekete geçmesini ister; 3 hiçbir şey sormadan çalışır.
- Dikkat sınırlıdır: aynı anda çok sayıda parlak nesne görsel aramayı yavaşlatır. Adımla ilgisizleri sakinleştirmek aranan şeyi öne çıkarır, ama her şey dokunulabilir kalır.
- Oyunun "seçim serbest, ipucu doğru parçayı söylemez" kuralı korunur: 3 yalnızca mevcut ipucunun (parça türü, yuva, soket) gösterdiği yeri öne çıkarır; yeni bilgi vermez. İpucu olmayan yerlerde (günlük görev, serbest mod) hiçbir şey soluklaşmaz.
- 2 yalnızca telefonda geçerli ve kablolar iki cihaz arasında olduğundan iki cihazı aynı anda görmeyi gerektirir; bu yüzden düşük.

## Riskler ve sonraki ölçüm
- Soluk cihaz yanlışlıkla "kapalı/devre dışı" sanılabilir. Önlem: opaklık 0,4'ün altına inmez, etiketler okunur kalır, her şey dokunulabilir.
- 4 (şema) devrimsel arayüze en iyi kapı: 3 uygulandıktan sonra ayrı bir turda yeniden değerlendirilir.
