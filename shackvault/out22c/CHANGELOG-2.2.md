# ShackVault 2.2 — değişiklik listesi (P1, 2026-12-07)

Mevcut alanların hiçbiri silinmedi. Yeni alanlar isteğe bağlıdır; her yeni blok `verified` ve `src` taşır. `null` yok. Kayıt sayısı 115 → 122.

## Taksonomi
- `schema_version`: 2.1 → 2.2. Yeni alanların tanımı `schema_2_2` bloğunda
- **Yüz geometrisi:** `pos` [x, y] artık her yüz için tanımlı. Ön/arka w×h, sol/sağ d×h, üst/alt w×d (`look.dims_mm`'den). x=0 sol kenar; yan yüzde x=0 ön panele en yakın kenar. y=0 üst
- **Yeni sinyal:** `ac` (Şebeke AC)
- **Yeni bağlantı tipleri (7):**
  - `dc-lead`: çıplak uç
  - `dc-cig-f` / `dc-cig-m`: çakmak soketi ve fişi
  - `banana-f` / `banana-m`
  - `schuko-f` / `schuko-m`: şebeke prizi ve fişi
- **Düzeltme:** `dc-term` (bağlama terminali) artık `dc-lead` ile eşleşiyor. Eskiden kendisiyle eşleşiyordu; terminal terminale takılmaz. Bunu kullanan kablo yoktu

## Yeni alanlar
- `ports[].pol` (+/−), `dir` (in/out), `a_max` (A), `captive` (sabit kablo ucu, örneğin şebeke kordonu)
- `look.port_layout` {verified, src, verify}: soket konumlarının nereden geldiği
- `controls[]`: oyuncunun kullandığı tuş ve şalterler. {id, label, kind (rocker|push|hold|rotary), action (power|tx|tune), face, pos, note}
- `power_in.psu_min_a`: üreticinin istediği en küçük kaynak akımı
- `output.meter` (none|analog-va|digital-va), `output.protection`
- `cable.legs` [{end, pol, color}]: DC uçlarının kutbu. `ends` artık ikiden fazla uç alabiliyor (çatallı kablo). `cable.mm2`, `cable.fuse_a`

## Kayıtlar
- **Soket konumları (`pos`), 40 port:**
  - IC-705, FT-891, GM660, VX-2000V, AH-705
  - Hepsi `verified: false`
  - IC-705 ve FT-891'de hangi yüzde oldukları kılavuz metninden alındı; panel üstündeki yerleri yaklaşık
- **IC-705:**
  - GND terminali sol yana eklendi. Tek bir alıntıda geçiyor, doğrulanmadı
  - POWER tuşu `controls`'a eklendi
  - `psu_min_a: 5` eklendi (Basic Manual s. 87)
- **FT-891:**
  - GND terminali arkaya eklendi
  - TUNER etiketi TUN/LIN oldu
  - POWER tuşu eklendi
  - `psu_min_a: 25` eklendi; kılavuza göre kırmızı uç + terminale gider
- **Güç kaynağı çıkışları:** 2.0'daki `accessory_socket` metninden port olarak çıkarıldı. Hepsi doğrulanmadı
  - Alinco DM-330MV: arka 32 A, ön terminal 5 A, çakmak soketi 10 A
  - Diamond GZV4000: arka 40 A, banana 6 A
  - Samlex SEC-1235M: arka terminal 30 A, analog V/A
  - Astron RS-35M: bağlama terminali 25 A, analog V/A. Önde mi arkada mı olduğu açık soru
- **Yeni kayıtlar (7):**
  - `generic-psu-13v8-10a` ve `generic-psu-13v8-25a`: oyunun güç kaynakları. Ürün değil, tip kaydı: + − terminal, 2 Powerpole, şalter, dijital V/A, Schuko kordon
  - `icom-opc-2421`: IC-705 DC kablosu. L fiş + kırmızı/siyah çıplak uç, 1,5 m, 4 A sigorta. Uzunluk ve sigorta satıcı sayfalarından, doğrulanmadı
  - `yaesu-ft-891-dc`: FT-891 DC kablosu. Kırmızı uç + terminale (kılavuz). Parça no, uzunluk ve sigorta bulunamadı
  - `generic-dc-pp-075`, `-25`, `-6`: Powerpole–Powerpole DC kablo, 0,75 / 2,5 / 6 mm²

## Açık sorular
- IC-705 yan panellerindeki ve FT-891 arka panelindeki soket yerleri kılavuz şekliyle karşılaştırılmalı. Kılavuz sayfaları bu ortamdan açılamadı (manualslib, icomuk.co.uk); bilgi arama sonuçlarındaki alıntılardan alındı
- GM660, VX-2000V ve AH-705'in arka panel yerleri ürün görselinden yaklaşık

## 2.2 doğrulama turu — üretici kılavuzlarıyla (2026-12-07)

Kaynaklar: Icom IC-705 Basic Manual (s. 2-1 ön panel, s. 2-3 yan paneller) ve Yaesu FT-891 Operating Manual (s. 4 aksesuarlar, s. 17 kumandalar, s. 24-26 arka panel). Konumlar kılavuz çiziminden ölçüldü (±0,05).

**IC-705**
- Sağ yan: SEND/ALC, TUNER, KEY, microUSB önde tek sütun (yukarıdan aşağı); DC 13,8 V daha geride, alt yarıda.
- Sol yan: ANT arkada üstte; SP/MIC tek kapak altında önde; GND ANT'ın altında. GND artık doğrulandı.
- SEND/ALC 3,5 mm fiş olarak doğrulandı (s. 13-3).
- POWER tuşu ön panelde sol tarafta, AF/RF düğmesinin altında [0,07; 0,42]: basınca açılır, 1 sn basılı tutunca kapanır.
- microSD yuvası kablo soketi olmadığı için listelenmedi.

**FT-891**
- Arka panel sırası (soldan sağa, üst sıra): GND, yazılım güncelleme anahtarı, TUN/LIN (8 pin mini-DIN), RTTY/DATA (6 pin mini-DIN), USB, REM/ALC, KEY, EXT SPKR. Altta: ANT solda, DC IN sağda.
- Yeni soket: REM/ALC (3,5 mm; FH-2 tuş takımı veya lineer amfiden ALC girişi).
- DC IN `dc-oem` → `dc-4pin` (2×2 pin; solda iki −, sağda iki +). Birlikte gelen kablo `yaesu-ft-891-dc` ucu `dc-4pin-m` oldu, 25 A sigorta eklendi, kayıt doğrulandı.
- psu_min_a 25 → 23 ("at least 23 A @ 13.8 VDC"). 25 A kablo sigortasıdır.
- Açma tuşu: POWER → PWR/LOCK, ön değil **gövdenin üstünde**, sağda öne yakın. Basılı tutunca açılır/kapanır; kısa basış ana düğmeyi kilitler.
- KEY notu: telsiz açıkken anahtar fişini takıp çıkarmak verici moduna geçirebilir (oyundaki "sıcak takma" ipucuna kaynak).
- Ön MIC soketinin yeri hâlâ yaklaşık.

**Şema metni**: üst/alt yüzde ön kenar aşağıdadır (y=1).

## 2.2 Görev 3 ekleri (kullanıcı onayıyla)

- **Surecom SW-102 / SW-102HF:** soketler yan yüzlerde. Kılavuzdaki resme göre TX sol yanda, ANT ve micro-USB sağ yanda; önceki kayıt "üst" diyordu, düzeltildi. Yerler resimden ölçüldü (±0,05). SW-102'de TX/ANT tipi istasyondaki birim gibi SO-239 yapıldı (N sürümü de var, not düşüldü). HF modelinin kendi çizimi bulunamadı: aynı kasa varsayıldı, doğrulanmadı işaretli.
- **SW-102 / SW-102HF POWER tuşu:** kırmızı tuş, basılı tutunca açılır (kılavuz, sorun giderme 1; bir kullanıcı notu 5-6 sn diyor). Okuma için en az 0,5 W gerekir (`rf.min_w`).
- **Yeni kayıtlar (oyun tip kaydı):** hazır koaks ara kablolar RG-58 PL-259–PL-259 1 m, RG-58 BNC–PL-259 1 m ve RG-213 PL-259–PL-259 15 m besleme kablosu. `cable.base` alanı kablonun kayıp tablosunu taşıyan kayda bağlanır.
