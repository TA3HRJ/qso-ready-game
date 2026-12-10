# ShackVault 2.1 — değişiklik listesi

Mevcut alanların hiçbiri silinmedi. 2.1 eklemeleri isteğe bağlıdır; her yeni blok `verified` ve `src` taşır. `null` yok.

## Taksonomi (1a)
- `schema_version`: 2.0 → 2.1
- Yeni türler: tuner, meter, multiplexer, interface, amplifier, switch, cable, adapter
- Yeni kategoriler (18–30): TUN-AUTO-EXT, TUN-MANUAL, MTR-SWR, MUX-DIPLEXER, MUX-TRIPLEXER, IFC-AUDIO-CAT, AMP-HF, AMP-VUS, SW-COAX, CBL-COAX, CBL-DC, CBL-CTL, ADP-RF
- `connectors`: 37 kod (aile, cinsiyet, eşi, TR/EN ad, çizim şekli, sinyal). Cinsiyet orta kontağa göre: pin = erkek
- `bands`: IARU Bölge 1 MHz sınırları, bölge notlarıyla (4 m, 1,25 m, 6 m)
- `signals`: rf, dc, ctl, usb, aud, cat, net
- `look_templates`: 15 çizim şablonu
- `schema_2_1`: yeni blokların tanımı (ports, power_in, tx_power, output, rf, look, cable)

## Kayıtlar (1b)
- `ports`: 71 kayıtta `antenna_connectors` içinden üretildi (konnektör kodlarıyla). `antenna_connectors` uyumluluk için duruyor
- `tx_power`: 69 kayıtta `tx_power_text` ayrıştırıldı (bant, en yüksek güç, kademeler, koşul). Metin alanı duruyor
- `rf`: 7 anten (bant, güç sınırı, bant başına kazanç sayısal, empedans)
- `output`: 4 güç kaynağı (nominal / ayar aralığı, sürekli ve tepe akım sayısal)

## Düzeltmeler
- SMA cinsiyeti ters olan 9 telsiz düzeltildi (kaynak: Ham Radio School, Signal Stuff):
  - Telsiz tarafı SMA erkek: Baofeng UV-5R, UV-82, DM-1701
  - Telsiz tarafı SMA dişi: Yaesu FT-4VR, FT-5DR, FT-60R, FT-70DR; Kenwood TH-D74A, TH-D75A
- SMA / Motorola cinsiyeti doğrulanmamış, `verify` notu eklendi: TYT MD-UV380, MD-UV390, BTECH UV-PRO, Anytone AT-D878UV II Plus, Alinco DJ-MD5XEG, Elecraft KX3 (2M), PicoAPRS V4, SainSonic AP510, Motorola DP4801e, GP340
- Türkçe kalıntılar İngilizceye çevrildi: KX3 "2M (Opsiyonel)", DM-330MV ve GZV4000 çıkış gerilimi metni
- Hustler 6BTV: `specs.gain_dbi` "Omnidirectional Vertical" bir kazanç değeri değil → `specs.pattern`

## 1c — Pilot modeller (2026-12-06)
Kayıt sayısı 89 → 90. Her yeni alan `verified` + `src` taşır; doğrulanamayanlar `verify` notu alır.

**Taksonomi**
- Yeni konektör kodları: `dc-oem` / `dc-oem-m` (üreticiye özel DC soket, kutudan çıkan kablo), `moto-acc16` (Motorola 16 pin arka aksesuar), `wlan`, `bt` (kablosuz, soketsiz)
- Yeni sinyal: `key` (mors anahtarı / keyer)
- `ports.face` değerleri: front | rear | top | bottom | left | right | internal
- `look` alanı belgelendi: dims_mm, weight_g ve layout (ekran, düğme, hoparlör yerleri; layout ürün görselinden yaklaşık)

**Icom IC-705**: 10 port (9 doğrulanmış)
- Sol: ANT BNC-f, SP 3,5 mm, MIC 2,5 mm. Sağ: TUNER / KEY 3,5 mm stereo, micro-USB, DC 13,8 V (kutudan çıkan kablo). Dahili: WLAN, Bluetooth
- power_in: 13,8 V ±%15 (11,73–15,87 V); TX < 3 A @ 10 W; RX 0,5 A; BP-272 7,4 V ile 5 W
- look: 200 × 83,5 × 82 mm, BP-272 ile 1,1 kg, 4,3" dokunmatik renkli ekran
- Açık: SEND/ALC jak boyutu

**Yaesu FT-891**: 8 port (3 doğrulanmış)
- Doğrulanmış: ANT SO-239, DC 13,8 V (≥25 A, 25 A bıçak sigorta), EXT SPKR 3,5 mm 2 pin
- power_in: 13,8 V ±%15, negatif şase; TX 23 A; RX 2,0 A (kullanıcılar pratikte ~1 A bildiriyor)
- look: 155 × 52 × 218 mm, 1,9 kg
- Açık: KEY jak boyutu, USB soket tipi, DATA (6 pin mini-DIN varsayımı, Digirig DR-891 kablosundan), TUNER (8 pin mini-DIN, 2.0 kaydından), MIC RJ45 (2.0 kaydından)

**Motorola GM660** (yeni, `motorola-gm660`, TRX-VUS-MOBILE, profesyonel): 4 port (2 doğrulanmış)
- Kaynak: GM660 teknik föyü GM660-RE(09/06)
- 403–470 MHz (UHF sürümü), 1–25 W ayarlanabilir, FM, IP54
- power_in: 13,2 V (10,8–15,6 V), negatif araç şasesi
- look: 186 × 180 × 59 mm (+9 mm ses düğmesi), 1450 g
- ANT BNC-f (istasyondaki UHF-dişi / BNC-erkek kablo ve aynı ailedeki GM350 ile uyumlu)
- Tahmin: TX akımı 8 A (`estimates` içinde, doğrulanmamış); föyde yok
- Açık: 16 pin aksesuar soketi (GM350'den), ön mikrofon soket tipi, DC fiş tipi, çıkış yılı

## 1d — İstasyon ekipmanı, kablolar, adaptörler (2026-12-06)
Kayıt sayısı 90 → 115 (25 yeni). Bağlantı bilgisi olan bütün kayıtlarda soket ve fiş kodları taksonomiyle denetlendi.

**Taksonomi**
- Fiş karşılıkları eklendi: mini-DIN 6/8, 3,5 / 2,5 mm jak, USB-A/B/C/micro, tuner kontrol; eksik eşler otomatik tamamlandı (DIN-13, RJ45, DB-15, Motorola 16 pin)
- Yeni: `wire-post` (tel terminali), `gnd-post` (topraklama)
- `ports.range_mhz`: amatör bandı olmayan aralıklar için (profesyonel telsiz, filtre, metre)
- `rf` alanları: max_w_fm, insertion_loss_db, isolation_db, tune_w
- `cable` alanı: kind (coax / control / audio / usb / adapter), ends, len_m, od_mm, loss_db_100m

**Cihazlar**
- **Icom AH-705** (tuner): 1,8–54 MHz, en çok 10 W, ayar için 5–10 W; TRX BNC-dişi, ANT SO-239, tel terminali, kontrol, DC. 13,8 V ±%15 ya da 2 × AA; ayarda < 300 mA, beklemede < 1 mA. 190 × 105 × 40 mm, 450 g, IP54 (kapaklar takılıyken)
- **Diamond MX-2000** (triplexer): ANT SO-239; LOW 1,6–60 / MID 110–170 / HIGH 300–950 MHz, çıkışlar PL-259. LOW ve MID 400 W CW, HIGH 250 W CW. Kayıp 0,15 / 0,2 / 0,25 dB, yalıtım 60 dB, 360 g
- **Diamond CP-VU8** (dikey anten): 80/40/20/15/10/6 m, 2 m, 70 cm; 200 W SSB / 50 W CW, V/UHF'de 150 W FM; kazanç 2 m 2,15 dBi, 70 cm 5,5 dBi; 2,7 m, 2,4 kg, SO-239. Kısaltılmış anten: 80 ve 40 m'de dar bant, tuner gerekli
- **Surecom SW-102** (125–525 MHz) ve **SW-102HF** (1,5–70 MHz): 120 W'a kadar; iç pil 14500 Li-ion, 5 V micro-USB ile şarj. SW-102 yalnız analog FM (DMR için değil)
- **Vertex Standard VX-2000V**: A sürümü 134–160 MHz, 25 / 5 W, 40 kanal; 10,8–15,6 V; gönderimde 6,5 A, alımda 0,2 A
- **Digirig Mobile**: USB-C, AUDIO ve CAT için iki 3,5 mm TRRS; CM108 ses, CP2102 seri

**Kablolar** (tipler; senin 25 m'lik kesimlerin profilde kalır)
- LMR-400, RG-213, RG-58: dB / 100 m kayıp tabloları (10–450 MHz)
- AH-705 ile gelen 2 m BNC koaksiyel ve 2 m kontrol kablosu; OPC-2475 (5 m koaksiyel) ve OPC-2474 (5 m kontrol): parça numaraları doğrulanmadı
- Digirig DR-891: mini-DIN-6 ses/PTT kablosu ve USB-B kablosu

**Adaptörler** (9): PL-259↔BNC-dişi, SO-239↔BNC-erkek, SO-239 ekleme (PL-258), çift PL-259, N↔SO-239, N-dişi↔PL-259, BNC ekleme, SMA-dişi↔BNC (Baofeng tipi), SMA-erkek↔BNC (Yaesu/Icom/Kenwood el telsizi)

**FT-891 düzeltmesi**: USB = USB-B, DATA = 6 pin mini-DIN (Digirig DR-891 kurulum kılavuzu ile doğrulandı)

**Açık kalanlar**
- SW-102: N mi SO-239 mu? İki sürüm var; oyun kataloğu SO-239 kullanıyor
- VX-2000V: anten ve mikrofon soket tipi, anma gerilimi (13,6 V tahmin), boyutlar (tek ikincil kaynak)
- MX-2000 boyutları, CP-VU8 HF kazancı
- AH-705 kontrol fişinin tuner tarafı

## 1d sonrası — çizim verisi (2026-12-06)
- `look.layout.keyrows` [{y, x0, x1, n}]: öndeki tuş sıraları (IC-705, FT-891, GM660)
- `look.layout.rear_fins` [x0, x1]: arkadaki soğutucu kanatların aralığı (FT-891, GM660)
