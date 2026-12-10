# ShackVault — Devir Notu

Amatör telsiz ekipman kataloğu. İlk klasörü `C:\Claude Projects\shackvault` idi; 2026-12-11'de QSO Ready Game deposunun `shackvault/` klasörüne taşındı. Bu nottaki `ShackVault.json` ve `ShackVault.taxonomy.json`, `shackvault/in-ShackVault.json` ve `shackvault/in-taxonomy.json` ile aynı dosyalardır; v1 yedeği bu klasörde.

## Dosyalar

| Dosya | Açıklama |
|---|---|
| `ShackVault.json` | Güncel katalog, 89 kayıt, hiç `null` yok |
| `ShackVault.taxonomy.json` | Sıralı tür/kategori listesi, enum ve `features` anahtar tanımları |
| `ShackVault.v1.backup.json` | İlk 82 kayıtlık orijinal dosya (yedek) |

Kayıtlar kategori sırası → marka → model sırasıyla dizili.

## Şema (v2.0)

- Kimlik: `id`, `brand`, `model`, `type`, `category`, `segment` (amateur/professional), `form_factor`
- `status`: `active` / `discontinued` / `announced`
- Güç: `tx_power_max_w` (sayı) + `tx_power_text`; antenlerde `max_input_power_w`
- `memory_channels` üst seviyede
- Uygulanmayan alanlar kaldırıldı; `aprs`, `kiss_tnc`, `chirp`, `hamlib` için `{"supported": false}` kullanılıyor
- `hamlib`: `verified_release: "4.7.1"` (resmî Hamlib listesiyle doğrulandı)
- `features` (isteğe bağlı) + `features_verified` (üretici sayfası metniyle teyit edilen anahtarlar)
- `links`: `official_page`, `scope` (product/category/brand), `verified`, isteğe bağlı `manual`, `datasheet`, `image_url`, `image_source` (manufacturer/rigpix.com), `image_source_page`
- Yeni 2025-26 modellerde `data_confidence` (partial/preliminary) ve `data_notes`

Türler: transceiver, data_modem, antenna, power_supply, rotator. 17 kategori (ör. `TRX-HF-BASE`, `TRX-VUS-HANDHELD`, `ROT-SAT`).

## Yapılanlar

1. **Veri düzeltmeleri.** M17 modu `mobilinkd-tnc4` kaydına eklendi. Hamlib id'leri resmî listeyle karşılaştırıldı, şu düzeltmeler yapıldı:

   | Kayıt | Eski | Yeni |
   |---|---|---|
   | ID-52A | 3087 | 3093 |
   | IC-2730A | 3074 | 3072 |
   | TM-V71A | 2029 | 2035 |
   | TH-D74A | 2039 | 2042 |
   | DX-SR8T | 1509 | 17002 |

   Hy-Gain Ham IV: eski id 801 Heathkit HD-1780'e aitti, bu yüzden `supported: false` yapıldı.
2. **Yanlış alarm.** Hamlib 603'ün iki rotatörde (G-450, G-5500) tekrar etmesi hata değil, ikisi de GS-232B protokolünü kullanıyor.
3. **Standardizasyon.** `DIGI` → `DATA`, `PSK` → `PSK31`. Türkçe metinler İngilizceye çevrildi, `status` kodlandı.
4. **Yeni modeller (7 kayıt).** Icom IC-7300MK2 ve IC-7110, Yaesu FTX-1 Field, FTX-1 Optima ve FTM-510DR, Kenwood TM-D750A ve TM-D750E. Yalnızca kaynaklardan doğrulanan alanlar yazıldı. IC-7110 ve TM-D750 "preliminary", özellikleri henüz kesinleşmemiş.
5. **Linkler.** Reseller (DX Engineering, Radioddity) ve ölü linkler çıkarıldı, üretici sayfaları eklendi.
6. **Görseller.** 89 kaydın 57'sine eklendi: 34 üreticiden, 23 rigpix.com'dan.

## Bilinen eksikler

- **Link doğrulaması.** 22 kaydın `links.verified` değeri `false`: siteler bot erişimini engelliyor veya bağlantı kurulamadı. Linkler arama sonuçlarından geldi, açıldıkları teyit edilmedi.
- **Yalnızca marka düzeyi link.** Motorola GP340 ve Hustler 6-BTV.
- **AlfaSpid RAK.** Üretici sitesi bulunamadı, WiMo dağıtıcı sayfasına bağlı (`source_type: authorized_distributor`).
- **Features doğrulaması.** 150 `features` değerinden yalnızca 54'ü üretici sayfasıyla teyit edildi. Yaesu sayfaları JavaScript ile yüklendiği, Kenwood sayfaları bot erişimine kapalı olduğu için bu iki markanın değerleri model bilgisine dayanıyor ve doğrulanmadı.
- **Yeni özellik taraması.** Sayfa metninden otomatik özellik ekleme denendi ama Icom sayfalarındaki menü ve ilgili ürün metinleri sonuçları bozduğu için hiçbir özellik eklenmedi.
- **Görselsiz 17 telsiz.** Elecraft K3S/KX3, Anytone AT-6666, Xiegu G90, Alinco DR-135T/DJ-MD5XEG, Motorola DM4601e/DP4801e/GP340, TYT MD-9600/TH-9800/MD-UV380/MD-UV390, Wouxun KG-UV920P-A, Baofeng DM-1701, Kenwood NX-5200, Yaesu FTM-510DR. Ayrıca 15 anten, güç kaynağı, rotatör ve APRS kaydı görselsiz.
- **Seçilen görsellerin doğruluğu.** Tek tek göz kontrolüyle teyit edilmedi.

## Önerilen sonraki adımlar

1. Yaesu ve Kenwood `features` değerlerini tarayıcı panelinde sayfaları işleyerek doğrula.
2. Görselsiz 17 telsiz için görsel bul.
3. `links.verified: false` olan 22 kaydı, sayfaları tarayıcıdan açarak kontrol et.
4. `data_confidence: preliminary` kayıtlarını (IC-7110, TM-D750A/E) üretici resmi özellikleri yayımlayınca güncelle.

## Notlar

- Hamlib verisi: https://github.com/Hamlib/Hamlib/wiki/Supported-Radios (sürüm 4.7.1).
- Üretici sayfaları çoğunlukla `curl` ile okunamıyor (Yaesu 500, Kenwood 403). Doğrulama için tarayıcı gerekebilir.
