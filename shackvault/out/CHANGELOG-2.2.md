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

## 2.2 Görev 4 ekleri (kullanıcı onayıyla)

Kaynaklar: Icom IC-705 Basic Manual s. 8-15, 8-16, 13-2; Yaesu FT-891 Operating Manual s. 26, 52, 53; Digirig getting-started ve DR-891 kurulum sayfaları; WSJT-X User Guide (settings-radio, settings-audio, controls-functions-main-window).

- **Yeni tipler:** `computer` (kategori PC-LAPTOP) ve `software` (SW-DIGI). Şemaya isteğe bağlı `usb`, `menu`, `pc`, `software` blokları ve `cable.data` eklendi.
- **Oyun tip kayıtları:** Windows dizüstü bilgisayar (sağ yanda 3 USB-A); USB kablolar micro-B–A, B–A, C–A ve veri hattı olmayan micro-B–A şarj kablosu.
- **IC-705 `usb`:** Icom USB Driver; "IC-705 Serial Port A (CI-V)" CAT için, "IC-705 Serial Port B"; ses "USB Audio CODEC" (ad kılavuzda yok, doğrulanacak). Kılavuzda USB baud ayarı yok.
- **IC-705 `menu`:** USB SEND (varsayılan OFF), DATA MOD (varsayılan USB). Seçenek adları Basic Manual'da yazmıyor, not düşüldü.
- **FT-891 `usb`:** Yaesu sanal COM sürücüsü; Enhanced COM Port CAT, Standard COM Port TX kontrolü (FT-991A notlarından, doğrulanmadı). Ses kaydı yok: kılavuz s. 26 USB üzerinden ses diyor, Digirig ve kullanıcı notları FT-891'de USB ses kartı olmadığını söylüyor; çelişki kayda yazıldı.
- **FT-891 `menu`:** 05-06 CAT RATE (4800), 08-09 DATA IN SELECT (REAR), 08-10 DATA PTT SELECT (DAKY).
- **Digirig Mobile:** soket yüzleri (USB-C bir uçta, AUDIO ve CAT öbür uçta, yaklaşık); `usb`: "USB PnP Sound Device", Silicon Labs CP210x COM, PTT RTS ile.
- **WSJT-X:** Radio sekmesi (Rig, Serial Port, Baud, PTT Method VOX/CAT/DTR/RTS, Test CAT yeşil/kırmızı), Audio (Input/Output), Tune.
- Şifre, lisans anahtarı ya da adres kaydı yok.

## 2.2 Duplexer (kullanıcı isteğiyle)

- **Yeni kayıt Diamond MX-62M** (kategori `MUX-DUPLEXER`): ANT SO-239 ortak kapı; LOW 1,6–56 MHz (HF + 6 m) ve HIGH 76–470 MHz (2 m + 70 cm) PL-259 kuyrukları. Kapı başına 200 W CW / 600 W PEP, kayıp LOW <0,2 dB, HIGH <0,3 dB, izolasyon 50 dB.
- Kaynak: Diamond MX-62M veri sayfası (deltron.nl) ile WiMo, hamradio.co.uk, Moonraker, Walcott Radio ilanları.
- **Doğrulanacak:** izolasyon (50 dB) tek ilandan; 76–120 MHz'in yalnız alış olduğu notu tek ilandan. Gövde ölçüsü ilanlardan, çizim aynı kasa varsayımıyla.
- Karşılaştırma için bakıldı, eklenmedi: Comet CF-416B (1,3–170 / 350–540 MHz, 0,15/0,25 dB, 60 dB; DX Engineering ve Universal Radio ilanları).

## 2.2 Oyun için çeşitlilik (kullanıcı isteğiyle)

- **Icom IC-7300**: `power_in` (13,8 V, TX 21 A, bekleme 0,9 A; Icom America ve kılavuz: harici kaynak en az 21 A), arka soketler (ANT SO-239, USB-B, GND, DC), POWER tuşu: basınca açılır, **2 sn basılı tutunca kapanır** (bir kılavuz kopyasından; doğrulanacak). Yerleşim ve ölçüler yaklaşık, `verified:false`.
- **Kenwood TM-V71A**: `power_in` (13,8 V ±%15, 50 W'ta 13 A altı; alış en çok 1,2 A), ANT SO-239 ve DC soketi. PWR tuşu yeri ve kapanma süresi yaklaşık.
- **Yeni kablolar** (oyun tipi, doğrulanacak): IC-7300 ve TM-V71A ile gelen 2 uçlu DC kablolar (`dc-2pin`; sigorta 25 A / 20 A varsayım).
- **Comet GP-9**: `rf.range_mhz` eklendi (2 m ve 70 cm). **Hustler 6BTV**: bant aralıkları ve 7,3 m boy (DX Engineering); 6 m'yi kapsamaz.
- Kaynaklar: Icom America IC-7300 sayfası ve kılavuzu (manualslib, K-State kopyası), kenwood.com TM-V71A teknik sayfası, RigReference, Hustler kataloğu (DX Engineering, hamradio.co.uk, GigaParts).

## 2.2 Ağ altyapısı (kullanıcı isteğiyle)

- **Yeniden tarama:** ağ verisi neredeyse boştu: yalnız IC-705'te `wlan` kapısı, IC-7300MK2'de `features.lan`, IC-7110 ve TM-D750A'da `features.wifi`. Hiçbir kayıtta LAN soketi yoktu.
- **Yeni isteğe bağlı `network` bloğu** (telsiz ve router): `lan`, `wlan`, `dhcp`, `protocol`, `control_port` / `serial_port` / `audio_port`, `needs`, `fixed_ip`. Dolu kayıtlar: IC-7610 (LAN, UDP 50001-50003, kılavuz s. 59), IC-9700 (LAN), IC-705 (WLAN), IC-7300MK2 (LAN, doğrulanacak), **FTDX10**: LAN kapısı yalnız isteğe bağlı SCU-LAN10 ünitesine gider; Wi-Fi yok, sabit IP (192.168.49.1, tek blogdan), DHCP yok: yani her LAN'lı telsiz router'a kendiliğinden kaydolmaz.
- **IC-7610 ve IC-9700 oyuna uygun hale getirildi:** `power_in` (IC-7610: 23 A TX, 3,0 A bekleme, servis kılavuzu; IC-9700: 18 A TX / 1,2 A RX, RigReference, doğrulanacak), arka soketler (ANT, DC, GND, LAN, USB), POWER tuşu, görünüm. Yerleşim ve ölçüler yaklaşık.
- **Yeni tip `router`** (kategori NET-ROUTER) ve **oyun tipi kayıt:** Wi-Fi router (4 LAN soketi, DHCP, 192.168.1.0/24); **LAN kablosu Cat5e 2 m** (kategori CBL-LAN); **dizüstü bilgisayara** LAN soketi ve Wi-Fi eklendi. IC-7610 ve IC-9700 için ürünle gelen DC kablolar (oyun tipi, doğrulanacak).
- Kaynaklar: Icom IC-7610 Basic Manual p. 59 ve RS-BA1 Installation Manual (manualslib), Spectrum Lab Icom LAN/WLAN kılavuzu, DX Engineering ve Yaesu SCU-LAN10 ilanları, WiMo blogu, RigReference IC-9700, HRD Remote Server destek makalesi (51000052485: TCP 7805/7806).

## 2.2 Dual-band mobil telsizler, tuner ve tuner isteyen anten (kullanıcı isteğiyle)

- **Oyuna hazır 3 dual-band mobil**: Yaesu FTM-300DR, Icom IC-2730A, AnyTone AT-778UV (ANT SO-239, DC soketi, PWR tuşu, `power_in`). Akım değerleri (TX 12/12/8 A, RX 1,0/1,1/0,8 A), yerleşim, boyut ve kablo sigortaları **yaklaşık**, `verified:false`; kılavuzdan doğrulanacak.
- **Üç ürünle gelen DC kablo** (oyun tipi, doğrulanacak).
- **Tuner**: `icom-ah-705` kaydına oyun alanı `rf.match_swr_max` (10:1, varsayım); yeni `generic-atu-auto` (genel harici otomatik tuner, 100 W, 6:1 civarı eşleştirme; marka değil).
- **Tuner gerektiren anten**: `generic-endfed-wire` (20 m end-fed tel, 9:1 unun, SO-239 besleme; `rf.needs_tuner`). Tuner'sız her bantta kötü eşleşir (oyunda ≈5,5:1, gösterim değeri).

## 2.2 USB/CAT: IC-7300, IC-7610, IC-9700 (kullanıcı isteğiyle)

- Üç telsize `usb` bloğu (Icom USB Driver, tek CI-V COM portu, "USB Audio CODEC") ve üç menü maddesi (USB SEND, DATA MOD / DATA1 MOD, CI-V USB BAUD RATE) eklendi.
- Kaynak: HRD destek makaleleri (IC-7300: 51000054679, IC-7610: 51000083466). DATA MOD varsayılanı ACC, USB SEND = OFF, CI-V USB Baud Rate varsayılanı Auto IC-7300 sayfasından. COM port adı/sayısı ve seçenek listeleri doğrulanmadı. IC-9700 tamamen IC-7610'dan varsayıldı.

## 2.2 İkinci uzun koaks (Görev 10: duplexer ile iki anten)

- `generic-coax-rg213-pl259-pl259-10m`: 15 m'lik besleme kablosunun 10 m'lik kopyası (oyun tipi kayıt). Bir telsizin iki antene gitmesi için ikinci uzun kablo gerekiyordu.

## 2.2 İki tek bantlı anten (Görev 11: triplexer ile üç anten)

- `generic-vertical-2m` (V-2M) ve `generic-vertical-70cm` (V-70CM): oyun tipi kayıtlar, gerçek bir marka değil (verified:false). Üç ayrı anten (HF, 2 m, 70 cm) için gerekli; katalogda yalnız 2 m ya da yalnız 70 cm anten yoktu.

## 2.2 GZV4000 kılavuzdan yeniden yazıldı + CX-210A koaks anahtarı

- `diamond-gzv4000`: kılavuza göre (5–15 V ayarlı, 40 A en çok, akım korumalı, analog metre, 12 A giriş sigortası, 8,25×4,25×11,75 in). Önceki 42 A tepe değeri bir kullanıcı yorumundandı; kılavuz 40 A max diyor, 40 yapıldı. 40 A'lık vidalı terminaller ARKADA; önde 6 A'lık snap-on çift ve çakmak yuvası var (oyunda yalnız arka terminaller bağlanabilir). v_nom 13,8 oyunun varsaydığı düğme ayarı.
- `diamond-cx-210a`: iki konumlu koaks anahtarı, 3 SO-239 (DC–1000 MHz, Walcott'a göre 1,5 kW). COM/1/2 etiketleri, düğme/kol ve boştaki portun topraklanıp topraklanmadığı kaynaklarda yok: varsayım (verified:false). 1,5 kW değerini yalnız bir satıcı veriyor.

## 2.2 Koaks T adaptörü (hasar modeli)

- `generic-coax-tee-uhf`: filtresiz T. İki telsiz aynı antene bunun üstünden bağlanırsa biri yayın yapınca öbürü tam gücün yarısını alır (3 dB bölünme). Oyundaki hasar modelinin tuzağı. Gerçek T'de bir PL-259 fiş ve iki SO-239 vardır; oyun üç SO-239 çizer (verified:false). 300 MHz üstünde UHF konnektör kötüleşir.

## 2.2 Beş VHF/UHF anten oyunda kullanılabilir

- `diamond-x50n`, `diamond-x510n`, `diamond-rh770`, `nagoya-na-771`, `arrow-ii-146-437-10wbp`: besleme soketinin kimliği `feed` yapıldı (etiket aynı kaldı), `rf.range_mhz` eklendi (2 m ve 70 cm bant listesinden varsayım; üreticilerin okunan sayfalarında kesin aralık yok).

## 2.2 IC-7300MK2 tamamlandı (Icom ürün sayfalarından)

- `icom-ic-7300mk2`: SO-239 ANT, 2 × SMA RX ANT IN/OUT, LAN, USB Type-C (çift sanal COM + ses), DC 13,8 V ±%15, TX 21 A, RX 0,7 A (bekleme) / 1,25 A (en yüksek ses), 100 W (HF/50 MHz), 50 W (70 MHz, Avrupa sürümü), 240×94×237,6 mm, 4,1 kg, 4,3 inç IPS dokunmatik. Kaynak: Icom America ve Icom Japan ürün sayfaları. HDMI çıkışı var ama oyunda soketi çizilmiyor.
- VARSAYIM (verified:false): soket konumları, POWER tuşu (2 sn basılı tut), menü adları ve COM port adları IC-7300'den alındı; Basic Manual PDF indirme sayfasının arkasında, okunamadı. DC konnektörü ve kablo uzunluğu/sigortası sayfalarda yok.
- `icom-ic-7300mk2-dc`: telsizle gelen DC kablosu (konnektör IC-7300 varsayımı).
