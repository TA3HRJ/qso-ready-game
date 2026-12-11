# QSO Ready — iş günlüğü (denetim için)

Kurallar: AUDIT/PROTOKOL.md · Tasarım notları: AUDIT/TASARIM-NOTLARI.md

## 2026-12-07 · Taban kaydı (P4 sonrası)
- Model: Opus 5.5 (yüksek efor) · İstek: "Devam" (P4), ardından tasarım notları + denetim kaydı.
- Durum: P0–P4 bitti. Oyun sürüm 7 yayında (version id 1796646546-a846), capabilities: downloads.
- Bu oturumdaki son değişiklikler (P4): günlük "Arızayı bul" görevi (FAULTS, gunStart, rng, paylaşım kartı), p5/patch8.py (kablo gövdeleri dokunuşu geçirir), p5/patch9.py (PSU ekranı dokunuşu kasaya geçirir).
- Test: AUDIT/tests/20261207T151243Z.txt → hata yok (M1–M4 kazanıldı, 8 günlük görev günü çözüldü: 5 FT-891, 3 IC-705).
- Bilinen boşluklar: PNG kaydet düğmesi test ortamında gizli (downloads yok) → gerçek sayfada denenmedi. Günlük çözücü 'chg' arızasını bu takımda kapsamıyor (önceki 10 günlük turda geçti).
- Kullanıcı geri bildirimi: AUDIT/TASARIM-NOTLARI.md — not alındı, uygulanmadı.
- Sıradaki: P5 (Telsiz kontrolü, Log akışı, FT-891 yazılım seviyeleri + serbest mod).
- Açık karar: uyarı metnindeki hata bildirme yolu (kullanıcıda).

## 2026-12-07 · P5: Görev 5, Görev 6, serbest mod
- Model: Sonnet 5.5 · İstek: "P5'e geç", "Görev 5'e devam et".
- Değişen dosyalar: qsoready/src/head.js, tail.js, head.html (yamalar p5/patch10–13.py). ShackVault kataloğuna DOKUNULMADI.
- Görev 5 Telsiz kontrolü (m5): bilgisayara "Programlar" sekmesi (HRD Rig Control, DM780, JS8Call). Kural: bir seri portu aynı anda tek program açar (S.pc.held). WSJT-X Rig listesine "Ham Radio Deluxe" (görev 5'te). Başlangıç: gunBench istasyonu, WSJT-X portu tutuyor, DM780 aynı portu istiyor.
- Görev 6 Log akışı (m6): #lgp paneli. Kural: QSO loga tek yoldan girer (doğrudan 2333 ya da GridTracker iletmesi), her buluta tek yükleyici (LoTW, QRZ gerekli; eQSL, Club Log isteğe bağlı). Başlangıç bilerek bozuk.
- Serbest mod (sb): çekmecede her şey, hedef yok; adım listesi yalnız durum gösterir (M().free → otomatik kazanma yok).
- FT-891 yazılım seviyesi: ayrı görev yapılmadı, Görev 4'ün FT-891 + Digirig yolu ve Görev 5 (FT-891 ile de oynanır) karşılıyor.
- Kaynak: eski oyun verisi (oyun/katalog.json) ve HRD destek makaleleri (hrdRig 51000052476, hrdDm 51000056269, hrdQso 51000052684), GridTracker WSJT-X yapılandırması, HRD N1MM→2333 yazısı. Oyundaki program kuralları (tek sahip, tek kapı, tek yükleyici) Defter'in saha notlarından (S10, S31); ShackVault'ta kayıt YOK, oyun içi senaryo verisi olarak kodda duruyor.
- Test: AUDIT/tests/20261207T152947Z.txt → hata yok (M1–M6, serbest mod, günlük).
- Açık risk: Program kuralları oyun kodunda; istenirse ShackVault'a "software" kaydı olarak taşınabilir (onay gerekir). PNG kaydet düğmesi hâlâ gerçek sayfada denenmedi.
- Yayın: sürüm 8, version id 1796657528-96f7. Commit 62b6ba1.

## 2026-12-07 · Serbest mod doğrulaması
- Model: Sonnet 5.5 · İstek: "Serbest mod devam".
- Kod değişikliği yok. p5/tsb2.js: Görev 5'in çalışan istasyonu serbest moda kopyalandı; altı durum satırı sırayla yandı (Test CAT, Tune sonrası hepsi ✓), oyun "kazandı" demedi (WON boş), "Görevi baştan başlat" masayı boşalttı. Hata yok.
- Test: p5/tsb2.js test-all.sh'a eklendi. Yayın yok (sürüm 8 geçerli).

## 2026-12-07 · Tasarım notu 2: kablo okunurluğu
- Model: Sonnet 5.5 · İstek: "Projeye devam" (tasarım notlarının en ağır maddesi).
- Değişen: qsoready/src/head.js, tail.js, head.html (p5/patch14.py). Katalog yok.
- Ne: sahnenin altına "Bağlantılar" listesi (her kablo: uçlar → bağlı olduğu soket ya da "boşta"). Satıra dokununca o kablo öne çıkar, diğerleri %22 görünürlüğe iner. Elde tutulan/seçili kablo ucu da aynı vurguyu verir. Vurgu yalnız arayüz durumu (HLC), oyun durumuna girmez; çizim kablo başına bir <g> ile sarıldı.
- Esneklik: oyun mantığına dokunulmadı; liste aynı END/CAB/S.att verisini okuyor, ileride şema/liste görünümüne taşınabilir.
- Test: AUDIT/tests/20261207T164908Z.txt → hata yok (tcons.js yeni).
- Yayın: sürüm 9, version id 1796662279-e46f.
- Sırada (TASARIM-NOTLARI): ödül geri bildirimi (3), basılı tutma "doğru yere mi basıyorum" (4), genel karmaşıklık (1).

## 2026-12-07 · Tasarım 1–3
- Model: Sonnet 5.5 · İstek: "1-2'yi yap. 3 için 2 seçenek daha bul, 4'ünü puanla, yükseği seçip geliştir."
- Tasarım 1 (sürüm 10): basılı tutma halkası (#hring, süre yazılı), cihaz gövdesine dokununca tuşlar kısa parlar (flashKeys; hangisinin doğru olduğunu söylemez). p5/patch15.py.
- Tasarım 2 (sürüm 10): tek noktada geri bildirim, feedback() render() sonunda durum farkından üretir: fiş takılınca halka + klik, adım tamamlanınca li.pop + iki notalı ses, kazanınca konfeti + dört nota, hatada mesaj sallanır + alçak ton, titreşim. Ses anahtarı #snd (varsayılan açık, localStorage 'qsor-snd'); prefers-reduced-motion animasyonları kapatır.
- Tasarım 3: AUDIT/TASARIM-3-PUANLAMA.md. 4 seçenek, 6 ölçüt, ağırlıklı: 1 Yakınlaştırma 40, 2 Tek cihaz kartı 44, 3 Otomatik adım ışığı 57, 4 Şema 40 (/65). Seçilen: 3. Puanlar HCI ilkelerine dayanan yargı, kullanıcı testi değil.
- Uygulama (sürüm 11, p5/patch16.py): litDevs() mevcut ipucu verisinden (HN) parlak kalacak cihazları çıkarır, diğerleri .calm (opaklık .42). İpucu yoksa (günlük, serbest mod, bazı adımlar) hiçbir şey soluklaşmaz; Soketler görünümünde kapalı; hepsi dokunulabilir kalır.
- Test: AUDIT/tests/20261207T172958Z.txt → hata yok (tfx.js, tlight.js yeni).
- Yayın: sürüm 11, version id 1796664750-330b.
- Denetimde bak: .calm yanlışlıkla "devre dışı" izlenimi verir mi; ses varsayılan açık olması kullanıcı kararıyla gözden geçirilmeli.

## 2026-12-08 · Serbest mod: Log akışı paneli
- Model: Sonnet 5.5 · İstek: "Sen seç ve devam et". Seçim: ikinci telsiz yuva çakışması (r2 ile pc/ifc aynı alanı kullanıyor) ayrı tasarım ister, bu yüzden ertelendi; Log paneli ucuz ve güvenli olduğu için seçildi.
- Değişen: head.js (renderLG göstermesi: M().log || M().free; serbest mod metni). Katalog yok.
- Test: AUDIT/tests/20261208T035022Z.txt → hata yok (tsb3.js yeni).
- Yayın: sürüm 12, version id 1796701963-0fe2.
- Açık: ikinci telsiz (slot düzeni), ShackVault program kayıtları (onay), uyarı metni iletişim yolu (kullanıcı kararı).

## 2026-12-08 · Çeşitlilik turu: telsiz/anten seçimi, bant modeli, duplexer, hata bildir
- Model: Sonnet 5.5 · İstek: "Her şey IC-705 çevresinde... telsiz, anten, güç kaynağı, aksesuar veritabanı... triplexer'a duplexer... başlangıçta birden fazla anten ve telsiz seçilmeli... hata bildirmeyi popup... ses açık kalsın."
- ShackVault (p1_22e.py, p1_22f.py; yedek git geçmişinde): **Diamond MX-62M duplexer** eklendi (kategori MUX-DUPLEXER; LOW 1,6–56, HIGH 76–470 MHz; kapı başına 200 W CW/600 W PEP; kayıp 0,2/0,3 dB; izolasyon 50 dB). Kaynaklar: deltron.nl veri sayfası, WiMo, hamradio.co.uk, Moonraker, Walcott. Doğrulanacak: izolasyon ve 76–120 MHz "yalnız alış" notu (tek ilan). Comet CF-416B yalnız karşılaştırıldı, eklenmedi.
- ShackVault: IC-7300 ve TM-V71A oyuna uygun hale getirildi (power_in: IC-7300 TX 21 A/alış 0,9 A, TM-V71A TX 13 A/alış 1,2 A; kaynak Icom America, Kenwood spec sayfası). IC-7300 kapatma: 2 sn basılı tutma (bir kılavuz kopyası). Yerleşim, ölçü, PWR tuşu yeri, 2 uçlu DC soketi ve kablo (IC-7300: 25 A, PG-20: 20 A sigorta) **varsayım, verified:false**. GP-9 aralıkları, 6BTV aralıkları ve 7,3 m boy eklendi.
- Oyun (p6/patch17–21.py): hata bildir penceresi (🐞: tür, açıklama, otomatik bağlam, kopyala / dosya kaydet; "Gönder" yalnız sayfada db yeteneği varsa görünür, şu an yok); bant modeli (BANDS, bandOf, swrOf, SWRT oyun değerleri, bant çipleri); başlangıç seçimi kartı (🎛, PICK); IC-7300 + TM-V71A + GP-9 + 6BTV çekmecede; Görev 7 "Tek anten" (duplexer/triplexer, mxEv/mxTx; iki bantlı telsiz triplexer'da bir bandını kaybeder); cabFor artık telsizin kendi kablosunu seçer; sandbox'a PTT.
- Oyun basitleştirmesi: bölücünün PL-259 kuyrukları oyunda SO-239 soket çizilir (gameNote); düzenli jumper koaksla bağlanır.
- PC görevleri (4–6, günlük) yalnız USB verisi olan telsizlerle (IC-705, FT-891) çalışır; yeni telsizler Görev 1–3, 7 ve serbest modda.
- Test: AUDIT/tests/20261208T052714Z.txt → hata yok (36 temiz errs). Yeni: p6/tbug.js, tnew.js, tpick.js, t7.js. sha256 qso-ready.html cb444e9a…
- Yayın: sürüm 13, version id 1796707826-8476, capabilities: downloads.
- Açık: hata bildirimlerini toplamak için db yeteneği (yetki/okuma kuralları doğrulanmadı); triplexer ile 3 antenli senaryo yok; yeni telsizlerin PC/CAT verisi yok; MX-2000 soket tipleri katalogda "uhf-m" (oyunda SO-239).

## 2026-12-08 · Ağ turu + dual-band mobiller + tuner + dinleme sesi (sürüm 14)
- Model: Sonnet 5.5 · İstekler: (1) "LAN/WLAN telsizler router'a kaydolabilir, HRD'nin remote özelliği çoğunda var, router'ı oyuna ekle, veritabanını tekrar tara"; (2) "UHF/VHF anteni olan dual-band mobil telsizleri dahil et; tuner'ları çekmeceye koy, görevlerde opsiyonel olsun, tune adımı ve cızırtılı sesin net lağaluga/FT8 sesine dönmesi".
- ShackVault (p1_22g.py, p1_22h.py; CHANGELOG-2.2.md): `network` bloğu (IC-7610, IC-9700, IC-705, IC-7300MK2, FTDX10; router kaydı `generic-router-wifi`; LAN kablosu `generic-lan-cat5e-2m`; laptop LAN/Wi-Fi portları). IC-7610/IC-9700 oyuna hazır. 3 dual-band mobil (FTM-300DR, IC-2730A, AT-778UV) + ürünle gelen DC kabloları. Tuner: AH-705 (doğrulanmış) + `generic-atu-auto`; antene tuner isteyen `generic-endfed-wire`.
- Dürüst bulgu: veritabanında `features.lan` yalnız 1 telsizde, `wlan` 5'te; "wlan olmayanların hepsinde LAN var" verisi katalogda yok. FTDX10'un LAN'ı router'a kaydolmaz (yalnız isteğe bağlı SCU-LAN10; sabit IP 192.168.49.1, DHCP yok, tek blog kaynağı). Icom IC-7610: UDP 50001/50002/50003, Network Control varsayılan kapalı (kılavuz s.59, doğrulanmış). HRD'nin Icom LAN'a doğrudan bağlandığı HRD belgelerinde doğrulanmadı; oyun bunu kural olarak alır ve Hakkında satırında yazar. HRD Remote Server: TCP 7805/7806 (HRD destek makalesi 51000052485).
- Doğrulanmamış (verified:false): IC-9700 güç/ağ ayrıntıları, tüm yeni mobillerin akımları/yerleşimi/kablo sigortaları, router ve ATU oyun tipi kayıtlar, tuner eşleştirme sınırları (10:1 ve 6:1 varsayım), uzun telin SWR'si (5,5 gösterim değeri).
- Oyun (p6/patch22.py, patch23.py): router (acc yuvası), LAN kablosu, Wi-Fi katılımı (şifreli ağ reddedilir), Ağ sekmesi (durum + IP, Network Control, HRD ağdan bağlan: telsiz/IP/port, Remote Server 7805, uzak istemci testi), Görev 8; tuner yuvası + TUNE tuşu (bant ve antene bağlı, bant değişince yeniden), hatta şeffaf; Görev 9 (tel anten): cızırtı → tune → net ses; Görev 3 ve serbest modda tuner opsiyonel; "Dinle" düğmesi: SWR'ye göre fısıltı/cızırtı/zayıf/net ses (lağaluga)/FT8 (WebAudio, gerçek kayıt değil, çizilmiş örnek); doğrudan antene yayında SWR>3 artık uyarır (önceden söylemezdi). Başlangıç seçicisinden tuner isteyen anten çıkarıldı.
- Bilinen sınır: ses gerçek sayfada kulakla doğrulanmadı (test yalnız modu ölçer: data-mode); AH-705 DC/kontrol kablosu modellenmedi; yeni telsizlerde PC/CAT verisi yok (Görev 4–6 ve günlük yalnız IC-705/FT-891).
- Test: AUDIT/tests/20261208T073526Z.txt → hata yok (43 temiz errs). Yeni: p6/t8.js, t9.js, tmob.js; chk.js m8/m9.

## Hepsi görünümü + kablo kanalı (sürüm 15)
- İstek: ön ve arka yüzü aynı anda göster (kılavuzlardaki gibi), seçim kaybolmasın; kablo yönetimi düzgün olsun.
- Yeni varsayılan görünüm "Hepsi": ön paneller üstte, arka paneller hemen altında; "Ön" ve "Soketler" görünümleri duruyor.
- Kablolar kablo kanalına dizilir: dik açılı, yuvarlak köşeli, çakışmayan şeritler (aralık boyama), tür rengi (koaks sarı, USB yeşil, ses mor, LAN mavi, DC kırmızı/siyah) + renk anahtarı. Ucu boşta kablolar eski sarkık çizimle kalır.
- Hata düzeltme: kablo ucu tutulurken takılı uçlar dokunuşu soketin üstünde engelliyordu; artık geçirgen.
- Testler: p5/t.js, p6/t7.js, p6/t8.js "focus" düğmesi yoksa atlıyor; yeni p6/tboth.js. Son kayıt: AUDIT/tests/20261208T080130Z.txt (hata yok).
- Bilinen sınır: telefonda anten kablosu telsizin üstünden geçiyor (köşe yolu yok); sığ ekranlarda sayfa uzar.

## USB/CAT yeni telsizler + hata bildirimi db + Görev 10 (sürüm 16)
- İstek: USB/CAT, hata bildirimleri için db, duplexer ile 2 anten senaryosu (3 anten/triplexer sonraki adım).
- USB/CAT: IC-7300 ve IC-7610 PC görevlerinde (4-6, günlük) çalışıyor: COM portu, CI-V USB baud, USB SEND, DATA MOD. Fabrika DATA MOD (IC-7300: ACC) ile TX sesi çıkmaz, kullanıcı USB'ye ayarlamalı (tNoAudM). IC-9700 USB verisi var ama HF yok, bu yüzden HF PC görevlerinde ve günlük görevde yok (PCR).
- Hata bildirimi: istemci tarafı hazır, yayında `reports` db yeteneği bildirildi (okuma admin, yazma view). Raporlar ArtifactData ile okunabilir.
- Görev 10: duplexer (MX-62M) ile iki anten (HF + VHF/UHF), yeni `ant2` yuvası; yanlış takış SWR 9.9, düzeltince HF ve 2 m yayın; yalnız IC-705 (tek ANT soketi). Yeni kayıt: 10 m RG-213 koaks (DB 144 kayıt).
- Doğrulanmamış (verified:false): IC-7300/7610/9700 COM port adı ve sayısı, sürücü öncesi cihaz adı, seçenek listeleri, IC-7610 menü yolları, IC-9700'ün tamamı (IC-7610'dan varsayıldı).
- Bilinen sınır: telefonda anten kablosu telsizin üstünden geçiyor; ses kulakla, PNG kaydet düğmesi gerçek sayfada doğrulanmadı.
- Test: AUDIT/tests/20261208T090204Z.txt → hata yok (45 temiz errs). Yeni: p6/tusb.js, p6/t10.js; chk.js m10.

## Kablo telsizin arkasından + SWR 19,9 (sürüm 17)
- İstek: telefonda anten kablosu telsizin arkasından geçsin; SWR bu cihazlarda 9,9 değil 19,9 yazıyor.
- Telefon + "Hepsi" görünümü: kablo gövdeleri ön panellerin altında çiziliyor (uçlar ve soketler üstte kalır). Masaüstü değişmedi.
- Bilinmeyen/uyumsuz anten-bant SWR'si 9,9 → 19,9 (`swrOf` varsayılanı). Bu değer ölçülmüş değil, oyun varsayımı; asıl değer cihazın göstergesine bağlı, kullanıcı bildirimine dayanıyor.
- Test: AUDIT/tests/20261208T091541Z.txt → hata yok (45 temiz errs). t10.js ekran görüntüsü tam sayfa.

## Görev 11: triplexer ile üç anten (sürüm 18)
- İstek: duplexer + 2 antenden sonra 3 anten senaryosu.
- Oyun (p6/patch27.py): üçüncü anten yuvası `ant3`; pencerede üç dikey; MX-2000 triplexer: LOW (1,6–60 MHz) HF, MID (110–170) 2 m, HIGH (300–950) 70 cm. Üçüncü koaks `feed3`. Dokuz adım; yanlış takışta (2 m ve 70 cm antenleri yer değiştirmiş) SWR 19,9; doğrusunda üç bantta yayın. Duplexer (MX-62M) bu görevde yetmez: 2 m ve 70 cm aynı soketten geçer.
- ShackVault (p1_22k.py, 146 kayıt): `generic-vertical-2m` (V-2M) ve `generic-vertical-70cm` (V-70CM), oyun tipi kayıtlar (verified:false). Katalogda yalnız 2 m ya da yalnız 70 cm anten yoktu; kazanç ve SWR oyun varsayımı.
- Bilinen sınır: yalnız IC-705 ile (tek ANT soketi); 6BTV/CP-VU8 HF için, GP-9 yedek olarak listede. Geniş ekranda 3. antenin etiketi kabloyla kısmen örtüşüyor.
- Test: AUDIT/tests/20261208T093409Z.txt → hata yok (47 temiz errs). Yeni: p6/t11.js; chk.js m11.

## Denetim düzeltmesi: günlük görev testi + PNG kartı (oyun sürümü 18, değişmedi)
- Bulgu: p5/g2.js (günlük görev testi) IC-7300/IC-7610 günlerinde yarıda çöküyordu (kablo adı, güç tuşu, baud, COM, ses aygıtı yalnız IC-705/FT-891 için yazılmıştı). test-all.sh yalnız grep'lediği satırları gösterdiği için v16-v18 süitleri "hata yok" yazdı. Yani IC-7300/7610 ile günlük görevin baştan sona tamamlanabildiği o ana kadar KANITLANMAMIŞTI; v16-v18 kayıtlarındaki "hata yok" ifadesi bu açıdan eksikti.
- Düzeltme: g2.js telsiz başına kablo/COM/rig/baud/ses seçimi yapıyor; 8 günün 8'i (IC-7300 ×3, IC-7610 ×2, IC-705 ×2, FT-891) bitiyor. Oyun kodunda hata çıkmadı, yalnız test eksikti.
- test-all.sh artık günlük görev bölümünde "N/N gün bitti" ve "faults seen" satırını arıyor; yarım kalırsa "HATA VAR" yazıyor.
- Yeni p5/gpng.js: günlük kartın PNG'si sahte `downloads` ile kaydediliyor: geçerli PNG (başlık 137 80 78 71), 84 KB, "Kart kaydedildi.". Gerçek claude.ai `downloads` izin penceresi test edilmedi.
- Test: AUDIT/tests/20261208T100805Z.txt → hata yok (56 temiz errs, 8/8 gün).

## Serbest kurulumda ikinci telsiz + etkin telsiz (sürüm 19)
- İstek: sandbox'ta ikinci telsiz.
- Oyun (p6/patch28.py): serbest kurulumda `r2` yuvası açıldı. Bilgisayar ve arayüz üst satırda kaldı, ikinci telsiz kendi satırına (geniş ekranda alt satır, telefonda tepsinin üstü) kondu. Yeni "Etkin telsiz" çipleri: anten, bilgisayar, PTT ve dinleme zinciri seçili telsize göre çalışıyor (`R1()` = etkin telsiz). Telsizin güç ya da PTT tuşuna basmak onu etkin yapıyor.
- Fiziksel doğruluk: her telsizin zinciri kendi kablolarına bağlı; anten bir telsize bağlıyken diğerinde "antene bağlı değil" çıkıyor. Bir anteni iki telsize paylaştıran koaks anahtarı yok (ayrı bir ek).
- Bilinen sınır: iki telsiz aynı anda yayında olabilir; ortak güç kaynağı yükü toplanıyor (mevcut davranış). Bant seçimi iki telsizde ortak.
- Test: AUDIT/tests/20261208T102635Z.txt → hata yok (58 temiz errs, 8/8 gün). Yeni: p6/tsb4.js.

## Düzeltme: kablo uçları arka panelin altında kalıyordu (sürüm 20)
- Kullanıcı telefon ekran görüntüsüyle bildirdi: v17'de kablo gövdelerini tüm panellerin altına almıştım; soketlere inen uçlar arka panellerin (FT-891 Arka, Bilgisayar, Digirig) altında kayboluyordu. İstenen yalnız "telsizin ön yüzünün arkasından geçsin" idi. Bu benim aşırı genellememdi; testler çizim sırasını denetlemediği için yakalanmadı.
- Düzeltme (telefon + Hepsi görünümü): çizim sırası arka paneller → kablo gövdeleri → ön paneller; kablo ön yüzün arkasından, arka panelin üstünden geçiyor, uçlar görünür.
- Test: AUDIT/tests/20261208T103952Z.txt → hata yok (58 temiz errs, 8/8 gün). Çizim sırası için otomatik denetim YOK; yalnız ekran görüntüsüyle (p6/shot29.js) bakıldı.

## Diamond GZV4000 + koaks anahtarı: bir anten, iki telsiz (sürüm 21)
- İstek: bir anteni iki telsize paylaştır; daha büyük (Diamond) güç kaynağını çekmeceye al.
- Kaynaklar: GZV4000 kılavuzu (Diamond, 120 VAC sürümü, PDF'i okundu): 5–15 V ayarlı, 40 A max, akım korumalı, analog metre, 12 A giriş sigortası, 8,25×4,25×11,75 in. 40 A'lık vidalı terminaller ARKADA; önde 6 A snap-on çifti ve çakmak yuvası var. CX-210A: Walcott sayfası (DC–1000 MHz, SO-239, 3½×2⅝×1½ in, "1,5 kW"). Diamond'da "CS201" yok (o Daiwa); en yakın Diamond ürünü CX-210A.
- ShackVault (p1_22l.py, 147 kayıt): `diamond-gzv4000` kılavuza göre yeniden yazıldı (önceki 42 A tepe değeri kullanıcı yorumuydu, kılavuz 40 A max diyor → 40; "banana" ön terminal iddiası kılavuza uymuyordu, kaldırıldı); `diamond-cx-210a` eklendi (type coax_switch).
- Oyun (p6/patch29-31.py): GZV4000 çekmecede (tüm görevler + serbest kurulum); arka panel "Hepsi" görünümünde kendi bölgesini alıyor, DC kabloları ARKA terminallere takılıyor; ön yüzde analog metre. Koaks anahtarı: COM + 1 + 2, düğmeyle konum; seçili konumdaki telsiz antene bağlanır, öbürü "anahtar öbür konumda" mesajı alır. Yeni Görev 12 (bir anten, iki telsiz, 7 adım). Serbest kurulumda da çalışır.
- DOĞRULANMAMIŞ: CX-210A'nın COM/1/2 etiketleri ve hangi SO-239'un ortak olduğu (oyun varsayımı), düğme mi kol mu, boştaki portun topraklanıp topraklanmadığı, 1,5 kW değeri (yalnız bir satıcı veriyor); GZV4000 ön 6 A terminalleri ve çakmak yuvası oyunda bağlanamaz; 13,8 V'un düğme ayarı olduğu varsayımı (oyunda gerilim düğmesi yok); fiş tipi (kılavuz 120 VAC).
- Bilinen sınır: iki telsiz birlikte yayın yaparsa fiziksel zarar oyunda modellenmedi (serbest kurulumda ikisi birden açık kalabilir; Görev 12'de öteki otomatik kapanır).
- Test: AUDIT/tests/20261208T110015Z.txt → hata yok (62 temiz errs, 8/8 gün). Yeni: p6/tgzv.js, p6/t12.js; chk.js m12.

## Fiziksel hasar modeli + tüm veritabanı katalogda (sürüm 22)
- İstek: iki telsizin yayını filtresiz paylaşılırsa fiziksel zarar olsun; tüm veritabanı oyuna girsin.
- Hasar modeli (p6/patch33 → head.js `rfIso`/`damageCheck`): yayındaki telsizin gücü, ortak hat üzerinden öteki telsizin anten girişine, aradaki parçaların yalıtımı kadar azalarak ulaşır. Parçalar: T adaptörü 3 dB (filtre yok), koaks anahtarı kataloğun isolation_db'si (>70 dB, ayrıştırılan sayı), duplexer 50 dB / triplexer 60 dB (kataloğa göre; geçen bantta yalıtım 0), metre ve tuner geçirgen. Giriş sınırı RXSAFE_W = 1 W: OYUN VARSAYIMI (katalogda alıcı giriş sınırı yok). Aşılırsa telsiz yanar (`S.dead`): kapanır, açılmaz (rDead), ön panelde "YANDI" damgası, etkin telsiz düğmesinde ✖. Masadan çıkarıp yenisi konabilir (oyun basitleştirmesi). Sayfa yenilense de durum kayıtlı (S içinde).
- ShackVault (p1_22m.py, 148 kayıt): `generic-coax-tee-uhf` (verified:false). Gerçek T'de bir fiş + iki soket var; oyun üç SO-239 çiziyor. Görev 12 ve serbest kurulum çekmecesinde; T'ye iki telsiz bağlayıp yayın yapınca öteki yanıyor.
- Katalog: 📚 düğmesi; 147 kaydın tamamı pencerede (arama, tür süzgeci, üretici bağlantısı, "oyunda / tam veri / yalnız kayıt" etiketi). SINIR: yalnız çekmecedeki kayıtlar masaya konabilir. Öbür 95 kaydın çoğunda (özellikle telsizler) bağlantı noktası konumu, ön panel ve güç verisi yok; bunları uydurmadım. Telsiz başına tam veri toplamak ayrı bir iş.
- Test: p6/t13.js (T yakar; koaks anahtarı ve duplexer yakmaz; ölü telsiz açılmaz), p6/tcat.js (katalog). Tam paket log: aşağıdaki dosya.
- Test: AUDIT/tests/20261208T130853Z.txt → hata yok (64 temiz errs, 8/8 gün).

## Katalog yalnız oynanabilir kayıtları gösteriyor (sürüm 23)
- İstek: tam verisi olmayan kayıtlar kafa karıştırır, katalogdan çıkar. Katalog artık yalnız oyundaki 53 kaydı listeliyor (build.py ALL=USED); "yalnız kayıt" etiketi ve açıklaması kaldırıldı. Veritabanı 148 kayıtlı kalıyor, oyuna girmeyenler gösterilmiyor. Test: p6/tcat.js (53 kayıt, hata yok); tam paket yeniden koşulmadı, değişiklik yalnız katalog listesi ve metni.

## Ön panelsiz parçalar: 5 anten + 9 adaptör (sürüm 24)
- İstek: ön panel istemeyen kayıtlar hemen dahil edilsin. Envanter: 5 VHF/UHF anten, 9 adaptör (oyunda işlevli); 4 rotor, 5 veri modemi, 3 güç kaynağı (panel ister), DC kablolar ve yinelenen kontrol kabloları şimdilik DIŞARIDA: rotor/modem için oyunda işlev yok, güç kaynakları panel çizimi ister. Uydurma işlev eklemedim.
- Yeni mekanik: adaptör bir sokete takılır (S.adp[soket] = üst üste en çok birkaç adaptör); kablo ucunun uyması gereken konnektör adaptörün öbür ucu olur. Gerçekçi sonuç: IC-705'in ANT soketi BNC dişi; PL-259'lu besleme kablosu için SO-239→BNC erkek adaptör gerekir. N dişi besleme soketli X50N/X510N için N erkek→SO-239 adaptör gerekir.
- ShackVault (p1_22n.py): 5 antenin besleme soketi kimliği `feed` yapıldı, `rf.range_mhz` eklendi (2 m/70 cm bant listesinden VARSAYIM). Oyundaki SWR değerleri (SWRT) bu antenler için OYUN DEĞERİ: gerçek ölçüm değil. Başlangıç seçicisinde yalnız SO-239 beslemeli antenler çıkıyor.
- Bilinen sınır: adaptör kaybı modellenmedi (kataloğa göre küçük kayıp var). Yalnız takılan sokete bağlı kablo varken adaptör eklenmez/sökülmez.
- Test: AUDIT/tests/20261208T134220Z.txt → hata yok (66 temiz errs, 8/8 gün). Yeni: p6/t14.js.

## IC-7300MK2 tam veriyle (sürüm 25)
- İstek: ön panelsizlerden sonra telsizleri popülerlik sırasıyla, tek tek okuyarak tam veriye çıkar. Sıra (yaklaşık, güvenilir satış verisi bulunamadı; eBay listeleri ve inceleme sayfalarından zayıf sinyal): IC-7300MK2, FT-710, FTDX10, FT-857D, FT-818ND, Xiegu G90, TS-590SG, KX3, IC-7100.
- IC-7300MK2 (p1_22o.py): Icom America + Icom Japan ürün sayfalarından okundu: SO-239 ANT, 2 × SMA RX ANT IN/OUT, LAN, USB Type-C (çift sanal COM + ses), DC 13,8 V ±%15, TX 21 A, RX 0,7 A, 100 W (50 W 70 MHz AB), 240×94×237,6 mm, 4,1 kg, 4,3" IPS. DOĞRULANMAMIŞ (verified:false, kayıtta işaretli): soket konumları, POWER tuşu (2 sn basılı tut), menü adları/varsayılanlar, COM port adları/rolleri, DC konnektörü/kablo uzunluğu/sigorta (IC-7300 varsayımı). Basic Manual PDF indirme sayfasının arkasında, okunamadı. HDMI oyunda çizilmiyor.
- Oyun: çekmece/PC görevleri (PCR, DCU/DCN), COM11–12, ICL bağlantısı, 25 A kaynak gerekli. Günlük görev telsiz havuzu değişmedi (ilk 4).
- Yaesu FT-710 / FTDX10: yaesu.com sayfaları okunamadı (içerik gömülü resim; ajan yalnız başlık okuyabildi). Başka kaynak (bayi sayfası, kılavuz PDF) gerekiyor; uydurma veri girilmedi.
- Test: AUDIT/tests/20261208T140615Z.txt → hata yok (68 temiz errs, 8/8 gün). Yeni: p6/t15.js.

## Telsizle birlikte kutusundan çıkan DC kablosu (sürüm 26)
- İstek (kullanıcı önerisi): telsizlerin orijinal güç kablosu kutudan çıkıyor; telsiz çekmeceden alınınca kablosu da gelsin, ikisi kendi yerine (telsiz yuvası, kablo tepsisi) gitsin; çekmece alanı kazanılsın.
- Oyun (p6/patch35): yalnız SERBEST KURULUMDA. Telsiz yuvaya konunca, "supplied" diye kayıtlı kablosu (10 kayıt) tepsiye çıkar; çekmecede ayrıca listelenmez; telsiz geri alınırsa kablo kutuya döner. Görev 1 (kablo seçmeyi öğreten) olduğu gibi kaldı; öbür görevler hazır kurulu başlıyor. Kablo ucu soketlere yine oyuncu takıyor.
- Sınır: kablosu "supplied" olarak kayıtlı olmayan telsizler (örn. kutuda kablosu doğrulanmamış olanlar) için bir şey değişmedi.
- Test: AUDIT/tests/20261208T141850Z.txt → hata yok. Not: test-all.sh çıktısında p6/tnew.js bölümü sessizce çökmüştü (kutu kablosu eklenince `item:dc7300` bulunamadı); özet "hata yok" yazdı. Bölüm başına "errs" sayısı karşılaştırılarak yakalandı, test düzeltildi (4 senaryo temiz). TODO: test-all.sh her bölüm için errs satırı sayısını denetlesin.

## Çekmece haznesi (sürüm 27)
- İstek: yerleştirilmiş telsizi uzaktaki çekmeceye taşımak telefonda zor; otomatik dönüş ya da sürüklerken beliren bir hazne önerildi.
- Oyun: bir yerleşik cihaz ya da adaptör sürüklenirken ya da dokunup seçilince ekranın sağ altında sabit bir "Çekmece" haznesi çıkıyor; üstüne bırakınca (ya da seçiliyken dokununca) cihaz çekmeceye dönüyor, sürüklerken üzerine gelince vurgulanıyor. Kablo uçları için hazne YOK (sağ kenardaki soketleri örtmesin diye; onlar için kablo tepsisi var). Otomatik dönüş yapılmadı: yanlışlıkla sürüklemede cihaz kaybolmasın.
- Test: AUDIT/tests/20261208T143336Z.txt → hata yok (70 temiz errs; bölüm başına errs sayısı önceki kayıtla karşılaştırıldı: yalnız p6/t16.js eklendi). Yeni: p6/t16.js (390 ve 1240 px).
- Bilinen sınır: hazne sağ altta 64 px; çok dar ekranda sağ kenardaki bir sokete bırakmayı engelleyebilir (yalnız cihaz sürüklerken görünür, kablo ucu sürüklerken değil).

## Görev çubuğu grupları + serbest kurulumda ＋/－ yuvalar (sürüm 28)
- İstek: "tek anten / iki anten / üç anten" ve telsizler için çok sayıda düğme oluyor; yanlarına +1 gibi bir yöntem ya da daha iyisi.
- Görev çubuğu (MGROUPS): aynı konunun varyantları tek düğmede. Anten: Görev 3 → ＋1 → Görev 10 (iki anten) → ＋1 → Görev 11 (üç anten); Paylaşım: Görev 7 (tek anten) → ＋1 → Görev 12 (bir anten, iki telsiz). 14 düğme 11'e indi, grup çubuktaki yerinde kalıyor, görev numaraları (LOG/test) aynı. Gizli varyant düğmeleri DOM'da duruyor (testler `$eval(...click())` ile tıklıyor).
- Serbest kurulum: başlangıçta 1 telsiz + 1 anten yuvası; ＋ ile 2. telsiz, 2. ve 3. anten yuvası açılıyor, － boş yuvayı kapatıyor (dolu yuva kapanmaz). Kayıtlı eski oyunlar: dolu yuvalar açık kalıyor.
- Yorum notu: "Anten tek anten iki anten üç anten" mesajını görev çubuğu olarak yorumladım; serbest kurulumdaki yuvalar için de aynı ＋ fikrini uyguladım.
- Test: AUDIT/tests/20261208T144338Z.txt → hata yok (73 temiz errs; bölüm sayıları önceki kayıtla karşılaştırıldı: yalnız p6/t17.js ve t18.js eklendi). 44 eski test dosyasının görev düğmesi tıklaması DOM tıklamasına çevrildi.

## Görev çubuğu: ＋1 kaldırıldı, etiketli seçici (sürüm 29)
- Geri bildirim: v28'de "Anten ＋1" düğmeleri ayrı kutulara bölünüp telefonda dağıldı; kullanıcı bunu anlaşılmaz buldu. Ardından: "Anten" ve "Telsiz" kelimesi görev başlıklarında yalnız bir kez geçmeli.
- Yeni düzen: çubukta tek "Anten" (Görev 3/10/11) ve tek "Telsiz" (Görev 2/7/12) düğmesi. Görev panelinde etiketli seçici: "Anten sayısı: 1 2 3" ve "Telsiz düzeni: Ayrı antenler · Bölücü · Koaks anahtarı". Görev 2'nin adı bu yüzden çubuktan kalktı (grup adı "Telsiz").
- Kalan sınır: çubuktaki numara grubun seçili görevinin sırasını gösterir; görev başlığı (h1) seçime göre değişir.
- Test: AUDIT/tests/20261208T150234Z.txt (p6/t7.js hâlâ eski düğmeyi tıkladığı için o koşuda düştü, 71 errs; bunu bölüm sayılarını önceki kayıtla karşılaştırarak yakaladım). t7 düzeltilip yeniden koşuldu: dup/tri errs [] (sw 1240/390). Tam paket yeniden koşulmadı; yalnız t7 ayrıca doğrulandı. t18.js yeni düzene göre yeniden yazıldı.

## Hata taraması ve tutarsızlık düzeltmeleri (sürüm 30)
- Yeni tarama araçları: p6/scan.js (tr/en anahtar eşliği, 14 görev × 2 dilde "undefined/NaN/{x}" ve boş metin taraması, görev başlığı/adım sayısı), p6/fuzz.js (rastgele dokunma ve sürükleme; 390 ve 1240 px; çekmece, yuva, seçici, hazne, ＋/－, görünüm düğmeleri), p6/scan2.js (görev→parça kimlikleri, REC→katalog, "Görev N" göndermeleri; elle çalıştırılır, pakette değil).
- Bulgular: tr/en eşliği tam (0 fark); konsol/sayfa hatası 0; fuzz hatası 0; görevlerdeki tüm parça kimlikleri tanımlı. Gerçek tutarsızlık: görev çubuğundaki numara grubun ilk üyesini gösteriyordu (Görev 11 açıkken "3 Anten"), ayrıca "13 Serbest kurulum" numarası 8-9'dan sonra gelip boşluk yaratıyordu.
- Düzeltme: çubuk numarası artık seçili görevin kendi numarası ("Görev 11" açıkken "11 Anten"); serbest mod ∞, günlük görev ★.
- Test paketi: her bölümün en az bir errs satırı olması şart; yoksa "HATA VAR (test çökmüş olabilir)" yazar. Önceki TODO kapandı. Bu şart v29'daki t7 çökmesini yakalardı. Bölüm adı güncellemeleri: t18, tcat.
- Test: AUDIT/tests/20261208T175642Z.txt → hata yok (78 temiz errs; önceki kayıt 73: +scan 1, +fuzz 4; bölüm bazında karşılaştırıldı).
- Sınır: fuzz yalnız hata/istisna arar, oyun kuralı doğruluğunu denemez; sürüm 30'daki derleme yalnız VER değişti (paket VER 29 derlemesiyle koştu).

## Ana sayfa ve görev metinlerinde eski sayı/senaryo düzeltmeleri (sürüm 31)
- Geri bildirim: ana sayfa metinleri eski kayıtlara göre yazılmış; yeni düzeltmelerle farklı sayı ve senaryolara işaret ediyor.
- Bulgular ve düzeltmeler:
  1. Görev 1 adım metni "Çekmecede iki kaynak var: 10 A ve 25 A" diyordu; çekmecede 3 kaynak var (40 A Diamond dahil). Sayı kaldırıldı: "birkaç güç kaynağı… yayında çektiği akıma yetecek olanı seç".
  2. Görev 1 telsiz ipucu 4 telsiz sayıyordu (IC-705, FT-891, IC-7300, TM-V71A); çekmecede 10 telsiz var. Liste kaldırıldı.
  3. Görev numaraları: çubuk 1-6, 8, 9 gösteriyordu (7 yoktu, 7/10/11/12 gruplara girmişti). Artık çubuk 1-8 kesintisiz: görev 7 (Ağ) → 7, görev 9 (Tuner) → 8; varyantlar grup numarasını taşır (Görev 2: Duplexer/Koaks anahtarı; Görev 3: iki/üç anten). `DN` tablosu çubuk rozetini ve görev etiketlerini aynı yerden besler.
  4. Görev 10 kazanma metni "Görev 11" diyordu; artık "Anten sayısını 3 yap".
  5. Çekmece adları: Türkçe arayüzde "DC power cable (supplied with IC-7300) DC kablosu" gibi İngilizce ve çift "DC kablosu"; artık "IC-7300 DC kablosu" / "IC-7300 DC cable".
  6. "yayında 3 A'e kadar" dilbilgisi hatası → "yayında en çok 3 A".
  7. Telsiz seçicisi etiketi: "Ayrı antenler" Görev 2 (güç bütçesi) için yanlıştı → "Güç bütçesi · Bölücü · Koaks anahtarı", etiket "Telsiz görevi".
- Dokunulmayanlar: senaryoya özgü model adları (örn. Görev 12'de IC-705 + IC-7300) senaryoyla tutarlı; "Kaynak" sütunundaki İngilizce kaynak künyeleri kaynak gösterimidir.
- Eski kayıtlar: önceki LOG girdileri (v14-v30) eski görev numaralarını (Görev 7/9/10/11/12) kullanır; tarihsel kayıt olarak değiştirilmedi. Yeni numara karşılığı: m8→7, m9→8, m7/m12→2, m10/m11→3.
- Test: AUDIT/tests/20261208T182022Z.txt → hata yok (78 temiz errs, v30 ile aynı bölüm yapısı).

## Ters kutup görünür değildi (sürüm 32)
- Geri bildirim: ekran görüntüsünde telsiz POWER'a basınca açılmıyordu, "güç sorunu yok" sanılmıştı. Neden: PSU'da kırmızı uç siyah (−) terminale, siyah uç kırmızı (+) terminale takılıydı. Oyun "Kutuplar ters!" diyordu ama bu mesaj sayfanın üstündeki Adımlar kartındaydı, masaya bakan oyuncu görmüyordu; çizimde de terslik gözle okunmuyordu (uçlar kelepçe, + / − işareti kelepçenin altında kalıyordu).
- Düzeltme: (1) PSU terminallerinin altında her zaman görünen + (kırmızı) / − (koyu) rozeti; (2) ters bağlıyken iki terminalde ✕, çevresinde kırmızı kesikli çerçeve ve "⚠ Ters kutup" etiketi; (3) başarısız her güç/yayın denemesinde ('bad' mesajları) ekranın altında 7 sn kalan bildirim (dokununca kapanır). Bildirim yalnız yeni 'bad' mesajında çıkar.
- Test: yeni p6/t19.js (ters bağla: etiket + bildirim; düzelt: etiket kalkar, telsiz açılır). AUDIT/tests/20261208T222745Z.txt → hata yok (79 temiz errs = önceki 78 + t19).
- Sınır: terminalleri ön yüzde olmayan PSU'da (Diamond GZV4000, terminaller arkada) rozet ve çerçeve çizilmez; bildirim yine çıkar. Etiket bazen kablo çizgisinin altında kalıp kısmen kapanır.

## Ters kutup: fazla uyarılar geri alındı, çizim okunur yapıldı (sürüm 33)
- Geri bildirim: v32'deki uyarılar (✕, kesikli çerçeve, etiket, + / − rozetleri, alt bildirim) aşırıydı; sorunu bulmak oyunun parçasıdır, asıl sorun çizimin perspektifiydi.
- Geri alınan: tüm v32 eklemeleri (terminal rozetleri, ✕, çerçeve, "Ters kutup" etiketi, alt bildirim ve CSS'i, revTag anahtarları).
- Düzeltme (yalnız çizim): DC uç kelepçesi küçüldü (19x12 → 12x10, beyaz çerçeveli), terminal büyüdü (r 12 → 14) ve kutbuna göre renkli halka aldı (+ kırmızı/koyu kırmızı halka, − siyah/açık gri halka). Kırmızı terminalde siyah uç ya da tersi artık gözle okunur. Oyunun "Kutuplar ters!" mesajı ve telsizin açılmaması aynen duruyor.
- Test: p6/t19.js sadeleştirildi (ters bağla: açılmaz; düzelt: açılır). AUDIT/tests/20261208T224442Z.txt → hata yok (79 temiz errs).
- Ders: kullanıcı bir şeyi göremediğinde çözüm uyarı eklemek değil, çizimi düzeltmektir; bulmak oyun deneyiminin parçası.

## DC kablosundaki anlaşılmaz siyah pabuçlar (sürüm 34)
- Geri bildirim: kablo terminallere gelirken iki bacakta da ne olduğu belli olmayan iki fazladan siyah pabuç var.
- Neden: sigortalı DC kablolarında (OPC-2421, kutudan çıkan kablolar) her bacağa sigorta tutucu çiziliyordu; koyu gri düz dikdörtgen olduğu için ne olduğu anlaşılmıyordu ve terminallerin üstüne biniyordu.
- Düzeltme (yalnız çizim): sigorta tutucu amber sigorta gibi çizildi ve amperi yazıyor ("4 A"); bacaklar sigortalı kablolarda uzatıldı, sigorta telin üzerinde terminalin hemen üstünde duruyor, terminale binmiyor. Oyun kuralı değişmedi (sigorta değeri zaten kablo verisinden geliyordu).
- Test: AUDIT/tests/20261209T051121Z.txt → hata yok (79 temiz errs).
- Sınır: bacak boyu yalnız cb.fuse_a olan kablolar için uzadı; sigortasız (Powerpole) kablolar aynı. Çok dar ekranda sigorta etiketi küçük (7,5 px yazı).

## Açık kaynak hazırlığı + fuzz'ın yakaladığı çizim hatası (sürüm 36)
- Not (denetimde eklendi): sürüm 35 ayrı kayıt almadı; 35'in tek değişikliği (Claude dışında Kaydet için tarayıcı indirme yedeği) bu girdide yazılı.
- İstek: QSO Ready Game adıyla MIT lisanslı açık kaynak, herkese açık GitHub, qsoready.aprsagent.com yayını. Bu bulut oturumunda yalnız dosya hazırlığı yapıldı: LICENSE (MIT), README (TR/EN), CONTRIBUTING, sorun şablonları, docs/ (index.html, CNAME, .nojekyll; build.py her derlemede docs/index.html yazar), başlık "QSO Ready Game", AUDIT/PROTOKOL adresi güncellendi, test kayıtlarındaki ve yama betiklerindeki sandbox yolları temizlendi (gizli anahtar/kişisel veri taraması: temiz).
- Claude dışında çalışma: Kaydet düğmeleri için düz tarayıcı indirme yedeği (DL), `window.claude` yoksa oyun yine çalışır (hata bildir veritabanı düğmesi gizli).
- Yapılamayanlar (kısıt): depo görünürlüğü, yeniden adlandırma, Pages, DNS ve alan adı yayını. GitHub belirteci geçersiz, proxy GitHub API'sini engelliyor, Chrome yok. Devir: DEVIR-YEREL-CHAT.md (yerel sohbette yapılacak).
- Hata: p6/fuzz.js masaüstünde (1240 px) "negatif rect boyutu" yakaladı; günlük görev #10'da (2026-12-10) Digirig'in soket paneli çok küçük bölgeye çiziliyordu (panels() ölçeği negatif). Düzeltme: panels() ölçek negatifse bölgeyi büyütüp yeniden dener. Tohum 1-3 masaüstü ve telefon: 0 hata.
- Test paketi açığı: fuzz çıktısı çok satırlı olunca ("errs 24 [") son denetim bunu kaçırıp "hata yok" yazmıştı (20261210T051754Z.txt). Düzeltme: fuzz çıktısında CONSOLE/PAGEERR satırları gösterilir, son denetim `errs N [` ve CONSOLE satırlarını da hata sayar; fuzz 3 tohuma çıkarıldı.
- Test: AUDIT/tests/20261210T053506Z.txt → hata yok (81 temiz errs: önceki 79 + fuzz 3. tohum ×2 ekran − eski eksik sayım; bölüm sayıları karşılaştırıldı).
- Sınır: fuzz yalnız çökme/konsol hatası arar; yeni günün günlük görevi her gün farklı olduğundan bu tür hatalar tarih değişince ortaya çıkabilir.

## Beta uyarısı + Windows'ta derleme (sürüm 37)
- Model: Sonnet 5.5 · Test: AUDIT/tests/20261210T055045Z.txt (p6/scan.js çöktü, aşağıda) → düzeltme sonrası 20261210T060112Z.txt → hata yok (81 temiz errs, 8/8 gün) · Commit: 387ca48 (yeni depoda tek ilk commit), LICENSE TA3HX: f4ed1dc.
- İstek: oyun beta olarak yayınlanacak, bilinen sorunlar olduğu belirtilmeli. Logonun altına TR/EN "BETA" notu ve GitHub sorun bağlantısı eklendi; alttaki açıklamada "prototip" → "beta sürümü"; README'nin başına iki dilde uyarı.
- Depo: yeni ad `qso-ready-game`; README klonlama adresi güncellendi. Eski `qso-ready` deposu gizli arşiv olarak kalır, geçmiş commit'ler yeni depoya taşınmaz.
- Hata: Windows'ta build.py HTML'i CRLF ile yazıyordu, p6/scan.js `}\n</script>` bulamayıp çöküyordu. Düzeltme: çıktı utf-8 ve LF ile yazılır. Test paketi çökmeyi doğru bildirdi ("HATA VAR").
- Not: Windows'ta test-all.sh Git Bash ile ve `python3` adı tanımlıyken çalışır.
- Sınır: sorun bağlantısı depo herkese açılana kadar dışarıdan açılmaz.

## VPS yayını ve bozuk açılan sayfa düzeltmesi (sürüm 37)
- Model: Sonnet 5.5 · Test: tam paket koşulmadı (değişiklik yalnız docs/index.html sarmalayıcısı); canlı adreste p4/t.js ve tarayıcı denetimi (aşağıda) · Commit: a6d3745.
- Yayın: https://qsoready.aprsagent.com (VPS 169.58.31.240, Apache `qsoready.conf`, dosya `/var/www/qsoready/index.html`, GoDaddy A kaydı, Let's Encrypt otomatik yenileme). GitHub Pages kullanılmadı.
- Güncelleme: derle, sonra `docs/index.html` dosyasını sunucudaki `/var/www/qsoready/index.html` üzerine kopyala. `git push` siteyi güncellemez.
- Hata (yayında yakalandı): docs/index.html `doctype`, `charset` ve `viewport` taşımıyordu; Türkçe harfler bozuk, telefonda sayfa 980 px genişlikte açılıyordu. Testler bu satırları kendileri eklediği için görmedi. Düzeltme: build.py docs/index.html'i tam belge olarak yazar.
- Doğrulama: canlı adreste telefon (390 px) ve masaüstü, UTF-8, taşma ve konsol hatası yok; p4/t.js görev akışı canlı adrese karşı koşuldu (kazanımlar tamam, errs []).
- Sınır: günlük görev "Kaydet" indirmesi ve diğer görevler canlı adreste ayrıca oynanmadı. Test paketi hâlâ docs/index.html'i değil qso-ready.html'i sınar.
- Not: sertifika yaklaşık 5 saat gecikti; GoDaddy'nin bazı ad sunucuları eski bölge kopyasını veriyordu.

## Denetim düzeltmeleri: yayınlanan sayfa testi, gömülü yazı tipleri, yayın betiği (sürüm 38)
- Model: Opus 5.5 · İstek: "audit", ardından denetim bulgularından 2–8'i düzelt.
- Yazı tipleri: Google Fonts bağlantısı kaldırıldı (her açılışta ziyaretçi IP'si Google'a gidiyordu; oyun kişisel veri toplamadığını söylüyor). Nunito, Chakra Petch, Share Tech Mono, Inter'in latin + latin-ext (Türkçe harfler) woff2 dosyaları `qsoready/fonts/` altında, OFL 1.1 metinleriyle; build.py `<!--FONTS-->` yerine base64 olarak gömer. Sayfa 408 KB → 758 KB.
- Test: yeni p6/tdocs.js, docs/index.html'i olduğu gibi açar (tam belge, UTF-8, 390 px genişlik, h1 Türkçe, yazı tipi yüklendi, dış istek yok); test-all.sh'e eklendi ve docs/index.html özetini de yazar. Sürüm 37'deki bozuk karakter/genişlik hatasını bu test yakalardı. test-all.sh sonucu ("hata yok"/"HATA VAR") artık kayıt dosyasının son satırında.
- Yayın: AUDIT/deploy.sh (QSO_DEPLOY=kullanici@sunucu); son test kaydı aynı docs/index.html özetini içermiyorsa ya da "hata yok" ile bitmiyorsa durur; kopyaladıktan sonra canlı sayfanın özetini karşılaştırır.
- Temizlik: docs/CNAME ve docs/.nojekyll (GitHub Pages artığı), hata ayıklama betikleri (p5/dbg.js, p6/dbg*.js, p6/dump.js, p6/fuzz_dbg.js) silindi; test paketi bunlara bağlı değildi. PROTOKOL.md güncel depo, yayın ve yazar kuralına göre yeniden yazıldı. v36/v37 girdilerine eksik alanlar eklendi.
- Sınır: Chakra Petch ilk ekranda kullanılmadığı için ilk açılışta yüklenmez (tarayıcı gerektiğinde yükler). CSP başlığı hâlâ yok (bulgu 9, bu turda istenmedi).

## aprsagent.com aile teması (sürüm 39)
- Model: Opus 5.5 · İstek: aprs-agent oturumunun önerisi, TA3HX onayı ("Evet, uyarla"). Standart: `_shared/aprsagent-site-standardi` sürüm 1.6.
- Kabuk: `qsoready/assets/family.css` (standardın birebir kopyası) ve APRS-Agent işareti build.py ile sayfaya gömülür (sunucu yalnız index.html verir). Üstte airmail şeridi, Maidenhead zemini, `.fam-bar` (işaret + APRS-Agent → aprsagent.com/#tools + QSO-READY + tema + EN/TR + GitHub), `.fam-foot` (Telsizci araçları, Kod MIT, İşleten: TA3HX), `#legal` bölümü TR/EN, README'de "Trademarks and disclaimer". ® kullanılmadı (sahibinin belgesinde ® kanıtı aranmadı; genel "olabilir" cümlesi). Oyunda APRS geçmediği için APRS® cümlesi yok.
- Renk: oyunun değişkenleri aile değişkenlerine bağlandı. Hedef/seçim/sayaç vurgusu lacivert `--accent2`, birincil düğme kırmızı `--accent`; hata rengi kırmızı kaldı (koyu temada ailenin #e2645f tonu, çünkü #d0605c koyu kartta 4,32:1'de kalıyordu). Kablo ve fiş renkleri (DC kırmızı/siyah, koaks) değişmedi. Köşeler 2px, başlıklar ve düğmeler mono BÜYÜK HARF; telsiz/anten seçim düğmelerinde büyük harf kapalı (Türkçe büyük harf "Diamond"u "DİAMOND" yapıyordu).
- Tema: varsayılan her zaman açık; işletim sisteminin koyu tercihine bakılmaz, düğmeyle seçilen `localStorage.theme`'de kalır. Sahne çizimindeki gece renkleri ailenin koyu tonlarına çekildi.
- Yazı tipleri: gömülü Nunito/Chakra Petch/Share Tech Mono/Inter ve `qsoready/fonts/` kaldırıldı; yalnız sistem fontları. Sayfa 758 KB → yaklaşık 434 KB.
- Emoji ikonlar (ayar, katalog, hata bildir, ses, hazne, dinleme) aynı kalemle çizilmiş SVG'lere döndü; arıza listesindeki emoji yerine renkli kare. Paylaşım metnindeki emoji (panoya kopyalanan sonuç satırı) kaldı. Günlük görev kartı (indirilen görsel) sarı yerine kâğıt zemin ve airmail şeridiyle.
- Test: yeni p6/tfam.js (375 ve 1280 px, işletim sistemi koyu iken): çubuk, alt bilgi, yasal bölüm, tema varsayılanı/düğmesi/hatırlama, EN metinleri, web fontu yok, emoji yok, taşma yok, telefonda yan boşluk 16 px, çubuk şeridin altında (5 px). Kontrast açık ve koyu temada 10 çift ölçüldü, en düşük 4,57:1 (koyu temada birincil düğme). p6/tdocs.js web fontu yerine "web fontu yok" ve theme-color kontrol ediyor.
- Sınır: sahne çiziminin iç şekilleri (yuva kutuları, cihaz gövdeleri) hâlâ yuvarlak köşeli; yalnız QSO Ready panosu 3 px'e indi. Kontrast ölçümü değişken çiftleri üzerinden, sahne içindeki her metin tek tek ölçülmedi. Diğer aile sitelerinin alt bilgisinde QSO Ready bağlantısı yok (onların deposu).
- Test: `AUDIT/tests/20261210T232328Z.txt` → hata yok (85 temiz errs satırı, günlük görev 8/8).

## Çekmece dolabı, açılır değer tablosu, TA3HX ShackVault, ® işaretleri (sürüm 40)
- Model: Opus 5.5 · İstek: TA3HX — çekmeceler dokununca gerçekçi açılsın, cihazlar kategorili çekmecelerde dursun; değer tablosu gerektiğinde açılsın ve alfabetik olsun; "TA3HX ShackVault" densin ve nasıl hazırlandığı alttaki açıklamada yazsın; markalar ®/©/™ taşısın.
- Çekmeceler: tek uzun liste yerine türe göre çekmeceler (Telsizler, Güç, Anten ve RF, Bilgisayar ve ağ, Kablolar, Adaptörler; boş olan görünmez). Çekmece önünde tutamak, ad ve "boş/toplam" sayacı. Dokununca ön yüz öne iner, tepsi önün altından kayarak çıkar (0,42 sn; hareket azaltma tercihinde animasyonsuz). Biri açılınca diğerleri kapanır; seçim `localStorage.qsor-drw`'de kalır. Oyuncunun dokunmadığı çekmece, adımın istediği parçayı tutuyorsa kendiliğinden açılır; kapattıysa önünde yanıp sönen nokta kalır. Kapalı çekmecenin parçaları odak almaz (inert). Sürükleyip çekmeceye geri bırakma aynı.
- Değer tablosu: kapalı başlar (details), açınca ilk sütuna göre alfabetik (dilin sıralaması), başlıkta değer sayısı. Kaynak notu tablonun altında her zaman görünür: değerlerin TA3HX ShackVault kataloğundan geldiği, kaynağın satırda yazdığı, kaynaksız değerin "doğrulanmadı" diye işaretlendiği, katalog ve oyunun Claude (Anthropic) yardımıyla hazırlandığı, değişikliklerin AUDIT/LOG.md'de olduğu. Oyun metinlerindeki 18 "ShackVault" → "TA3HX ShackVault".
- Markalar: ® yalnız sahibinin kendi belgesinde ® gösterdiği adlara kondu (aile standardı §3): Icom (Icom kılavuzlarındaki marka notu), AnyTone (Qixiang'ın kendi firma sayfası: "ANYTONE trademark is registered"), Powerpole (Anderson Power Products kataloğu), Ham Radio Deluxe (HRD Software sitesi). Yaesu, Kenwood, Diamond, Comet, Hustler, Digirig, Nagoya, Arrow, Surecom, WSJT-X için sahibin belgesinde ® bulunamadı; Diamond ® yalnız distribütör belgesinde, Digirig ve Kenwood tescili yalnız üçüncü taraf listelerinde. ™ kullanan sahip bulunamadı. © marka işareti değil; alt bilgiye "© 2026 TA3HX" (oyunun kendisi) eklendi. ® çekmecede her markanın ilk geçtiği parçada ve yasal bölümdeki listede.
- Test: yeni p6/tdrw.js (375/1280 px, kancasız): ipucu çekmecesi açık, akordeon, tepsi yüksekliği, kapalı çekmecede odak yok, yeniden yüklemede hatırlama, kapanma, tablo kapalı ve A–Z, not "TA3HX ShackVault", ® listesi ve ©. Eski testler parçaları açık çekmecede bulduğu için AUDIT/pw-open-drawers.js (node --require) her sayfada bütün çekmeceleri açar (sayfa değişkeni `__qsorDrw`; testlerin çoğu about:blank'te çalıştığından localStorage kullanılamıyor). Bu kanca oyunda tek satırlık bir okuma bırakır, ziyaretçide etkisi yok.
- Lisans notu (aprs-agent oturumu üzerinden TA3HX isteği): yasal bölümün sorumluluk reddine ilk madde olarak ve README'ye; yayın lisans ister (Türkiye'de KEGM'nin verdiği Amatör Telsizcilik Belgesi ve çağrı işareti; ilk metindeki BTK, aynı oturumun düzeltmesiyle KEGM yapıldı), oyun lisans yerine geçmez; sinav.aprsagent.com bağlantısı.
- Sınır: sunucu hâlâ yalnız index.html veriyor (tek dosya); bu sürüm çok dosyaya geçmedi, gerek olmadı. Çekmece animasyonu gerçek telefonda elle denenmedi. ® kanıtları web aramasıyla bulundu, ulusal tescil veri tabanlarında tek tek bakılmadı.
- Test: `AUDIT/tests/20261211T054911Z.txt` → hata yok (87 temiz errs satırı, günlük görev 8/8).


## Lisans notundan dinleme cümlesi çıkarıldı (sürüm 41)
- Model: Opus 5.5 · İstek: TA3HX — "Yalnızca dinlemek için lisans gerekmez." cümlesini kaldır. TR, EN ("Listening alone needs no licence.") ve README'den çıkarıldı; notun geri kalanı aynı.
- Test: `AUDIT/tests/20261211T060236Z.txt` → hata yok (87 temiz errs satırı, günlük görev 8/8).

## Arka plan QSO sesi, ayrıntılı çekmeceler, favicon (sürüm 42)
- Model: Opus 5.5 · İstek: TA3HX — telsiz açılınca rahatsız etmeyen, sürekli dönen, anlaşılmayan sembolik bir QSO sesi (bilgisayarsız CW çağrısı, bilgisayarla FT8 vb.); güç ve anten kablolarının, henüz görünmeyen konnektörlerin ve geri kalan her şeyin ayrı çekmecesi; favicon güncellensin.
- Ses: telsiz açık ve ses düğmesi açıkken kendiliğinden başlar, oyun bitene ya da telsiz kapanana kadar döner. Senaryoya göre: HF bandında bilgisayar alım yapmıyorsa rastgele harflerden CW (yaklaşık 18 wpm, 560–780 Hz, istasyonlar arası 4–11 sn sessizlik); HF'te bilgisayar alım yapıyorsa 15 sn dilimlerinde FT8 benzeri 8 ton (6,25 Hz aralık, 0,16 sn, dilimde 2–4 istasyon); VHF/UHF'te FM: squelch açılışı, birkaç anlaşılmaz hece, squelch kuyruğu. Sesler düşük seviyede, alttaki band gürültüsü çok hafif. Anten yoksa ya da SWR yüksekse aynısı kısık (çatırtılı) gelir. Rastgele üretildiği için hiçbir harf dizisi veya mesaj çözülebilir değildir. Dinle düğmesi açıkken o ses devralır, arka plan susar. Durum `html[data-amb]`'de (test için).
- Çekmeceler: Telsizler, Güç kaynakları, Antenler, Tunerler, Bilgisayar ve ağ, Güç kabloları, Anten kabloları, Diğer kablolar, Adaptör ve konnektör, Diğer (ölçü aletleri, anahtar, dağıtıcı, yönlendirici dışındaki aksesuarlar). Boş çekmece görünmez. Oyunda konnektörler ayrı parça değil, kablo uçlarında ve adaptörlerde duruyor; bu yüzden "Adaptör ve konnektör" çekmecesi adaptörleri tutuyor, tek başına konnektör parçası eklenmedi.
- Favicon: SVG simge v39'da aile rengine geçmişti, ama 32 px PNG ve 180 px apple-touch simgesi eski renklerde kalmıştı; ikisi SVG'den yeniden çizildi.
- Test: yeni p6/tamb.js (`data-amb` yalnız ses zinciri gerçekten kurulduysa türü, kurulamadıysa `fail` yazar; görev 1: başta sessiz, yalnız PSU açıkken sessiz, telsiz açılınca `cw-w` — antensiz HF, kısık CW; ses kapatınca sessiz, açınca geri; tür eşlemesi cw/ft8/fm/cw-x/off; 6 sn döngüde hata yok). p6/tdrw.js yeni çekmece adlarıyla.
- Sınır: sesin gerçek kulakta rahatsız etmediği elle dinlenerek doğrulanmadı (tarayıcıda otomatik test sesi duymaz, yalnız türü ve hatasızlığı ölçer).
- Test: `AUDIT/tests/20261211T062924Z.txt` → hata yok (günlük görev 8/8).

## Boş çekmeceler de görünür (sürüm 43)
- İstek: TA3HX — "Çekmece sayısı artmalıyken azalmış": v42'de görevde parçası olmayan çekmeceler gizleniyordu, görev 1'de yalnız 3 çekmece kalıyordu. Artık on çekmecenin hepsi her görevde dolapta; parçası olmayan soluk görünür, sayacı 0/0, açılınca "Bu görevde bu çekmece boş." yazar.
- Kablo tuner'ın arkasında: TA3HX ekran görüntüsüyle bildirdi (tuner görevi, AH-705): koaks kabloların gövdeleri tuner'ın altında kalıyor, yalnız uçları görünüyordu. Neden: tuner ve aksesuar yerindeki cihaz (ölçü aleti, anahtar, dağıtıcı) bilerek kabloların üstüne çiziliyordu ("yanından geçen kabloları örtsün" diye). Artık ikisi de kablolardan önce çiziliyor; kablolar onlara giderken ve yanlarından geçerken üstte. Telefonda (390 px) ve masaüstünde (1240 px) p6/t9.js sonunda ekran görüntüsüyle bakıldı; çizim sırası için hâlâ otomatik denetim yok.
- Adaptör ve kablo eksik: TA3HX ekran görüntüsüyle bildirdi (görev 3, IC-705 + SW-102HF + AH-705): telsiz → SWR metre → tuner → anten zinciri kapanmıyordu. Neden: görev 3'te adaptör hiç yoktu (adaptörler yalnız serbest kurulumdaydı) ve SWR metre ile tuner arasına ikinci bir kısa koaks yoktu; AH-705'in TRX'i BNC dişi, SWR metrenin soketleri SO-239. Düzeltme: koaks kullanan bütün görevlere (3, 4, 5, 6, 7, 9, 10, 11, 12, Arızayı bul) dokuz adaptörün hepsi eklendi; görev 3 ve 9'a ikinci PL-259 ↔ PL-259 1 m kablo eklendi. Yeni test p6/tconv.js: IC-705'te "PL-259 → BNC dişi" adaptörü SWR metrenin ANT'ına + AH-705'in BNC kablosu; IC-7300'de "SO-239 → BNC erkek" adaptörü AH-705 TRX'e + PL-259 kablo; ikisinde de zincir kapanıyor, tuner bağlı, RF antene ulaşıyor.
- Test: `AUDIT/tests/20261211T145109Z.txt` → hata yok (günlük görev 8/8).

## Arka/yan panellerin yerleşimi (sürüm 44)
- İstek: TA3HX ekran görüntüsüyle bildirdi (görev 4, IC-705 + dizüstü, Hepsi görünümü): "Bilgisayar soketi anlaşılmıyor". Neden: geniş ekranda telsiz, dizüstü ve güç kaynağının arka/yan panelleri yan yana tek sıraya sığdırılıyordu; dizüstünün yan yüzü gerçek oranıyla (çok ince) 9 px yüksekliğe iniyor, telsizin soket etiketleri dizüstünün panellerinin üstüne taşıyordu. Ayrıca sıra genişliği cihaz türüne göre ayarlanacakken yer adına (r1, pw) bakıldığı için telsiz hiç geniş pay almıyordu.
- Düzeltme: geniş ekranda her cihaz kendi sırasında (telsiz 160, dizüstü 120, diğer 130 px); telefonda telsiz sırası 230 px, böylece IC-705'in iki yan yüzü alt alta, etiketleri ayrı. İnce yüzler (dizüstü yanları) en az 30 px yüksekliğinde çiziliyor; soket konumları oranla aynı.
- Test: yeni p6/trear.js (görev 4, 390/1000/1280 px): farklı cihazların panelleri üst üste binmiyor, dizüstü yan yüzü en az 30 px. v43 derlemesinde çalıştırıldığında 390 px'te 16, 1280 px'te 9 px buldu (yakalıyor). Sınır: test panel dikdörtgenlerine bakıyor; etiket yazılarının çakışmasını ölçmüyor, onlara 390 ve 1280 px ekran görüntüsüyle bakıldı.
- Test: `AUDIT/tests/20261211T153143Z.txt` → hata yok (günlük görev 8/8).

## Yanan telsizin yerine yenisi (sürüm 45)
- İstek: TA3HX ekran görüntüsüyle bildirdi (görev 12, "Bir anten, iki telsiz"): telsiz yandı, çekmecede başka telsiz yok. Neden: görev 12 (ve 7, 9 gibi) telsizleri ve güç kaynağını masada hazır başlatıyor, ama bu parçalar görevin çekmece listesinde yoktu. Yanan telsizi masadan çıkarınca oyun "yerine yenisi konabilir" diyordu, ama koyacak telsiz çekmecede görünmüyordu.
- Düzeltme: görevin masada başlattığı cihazlar artık kendi çekmecesinde de duruyor ("masada" diye soluk). Kapatılıp çekmeceye bırakılan cihaz geri parça olur ve yeniden takılabilir; yanmış telsizde yanık işareti çıkarınca silinir, takılan "yenisi" çalışır (bu mantık eskiden de vardı, yalnız çekmecede görünmüyordu).
- Test: yeni p6/tswap.js (görev 12): başta Telsizler çekmecesinde iki telsiz "masada"; IC-7300 kapatılıp çekmeceye bırakılınca çekmecede parça olarak görünüyor; yerine takılınca oturuyor. Yanma senaryosu otomatik olarak üretilmedi (iki telsizi tee ile bağlayıp yayın yapmak gerekiyor); çıkarma kodu yanık işaretini sildiği için aynı yoldan geçiyor.
- Test: `AUDIT/tests/20261211T163110Z.txt` → hata yok (günlük görev 8/8).

## Yanmış telsizle kazanma, T ve anahtar simgeleri, serbest kurulumda iki telsiz yan yana (sürüm 46)
- Kazanma hatası: TA3HX ekran görüntüsüyle bildirdi (görev 12): T adaptörüyle IC-7300 yandı; yanmış telsizi değiştirmeden T'yi CX-210A ile değiştirip kabloları bağlayınca konfeti patladı. Neden: iki telsizin "yayın yaptı" işaretleri T adaptörü takılıyken konmuştu ve kalıcıydı; anahtar takılınca bağlantı adımları da tamamlanınca görev bitti. Masadaki yanmış telsiz kazanmayı engellemiyordu. Düzeltme: (1) masada yanmış telsiz varken hiçbir görev kazanılmaz; (2) görev 12'de yayın yalnız koaks anahtarı üzerinden yapılırsa sayılır; (3) masadan çıkarılan telsizin yayın işaretleri silinir (takılan yenisi yeniden yayın yapmalı).
- Simgeler: T adaptörü, koaks anahtarı ve (önceden) dağıtıcı dışındaki aksesuarlar çekmecede SWR metre simgesiyle görünüyordu, çünkü aksesuar simgesi türe bakmadan SWR metreyi çiziyordu. T adaptörüne T biçiminde gümüş konnektör, koaks anahtarına döner düğmeli kutu simgesi verildi.
- Serbest kurulum: TA3HX — "telsizler birbirinden uzaklaştı, kafa karıştırıcı". İkinci telsiz eklenince, bilgisayar üst sırada kalsın diye ikinci telsiz arka panellerin ve güç rafının altına iniyordu. Artık iki telsiz üst sırada yan yana (telefonda alt alta), bilgisayar ve arayüz alt sırada; tuner yeri yanlarında yer bulamazsa daraltılmıyor.
- Test: yeni p6/tburn.js (TA3HX'in görev 12 senaryosu: T, IC-705 yayını → IC-7300 yanar; T çıkar, CX-210A, kablolar, IC-705 yayını → görev kazanılmadı; T ve anahtar simgelerinde SWR ekranı yok). Serbest kurulum düzeni 390 ve 1100 px ekran görüntüsüyle bakıldı. Sınır: yanmış telsizi değiştirip ikisiyle anahtar üzerinden yayın yapınca kazanmanın geldiği otomatik denenmedi (yeni telsizin DC kablosunu ve koaksını baştan bağlamak gerekiyor); kazanma koşulu kodda yalnız yanmış telsiz ve iki yayın işaretine bakıyor.
- Favicon Chrome'da görünmüyordu (TA3HX): simge bağlantıları yayımlanan sayfada `<body>` içindeydi, çünkü build.py oyun parçasını (başında `<title>`, simge `<link>`'leri) olduğu gibi gövdeye koyuyordu; Chrome gövdedeki simge bağlantılarını almıyor. build.py artık parçanın baştaki `<title>/<meta>/<link>` satırlarını `<head>`'e taşıyor (biri eksikse derleme durur). Sunucu /favicon.ico'ya 403 veriyor; sayfa simgesini `<head>`'deki bağlantıdan aldığı için dokunulmadı. Chrome dışındaki tarayıcılarda elle bakılmadı.
- Sürüm ve yenilikler (TA3HX: "GitHub'a gitmeyenler de anlasın"): alt bilgide "Sürüm 46 · 11 Aralık 2026"; sayfanın altında açılır "Yenilikler" bölümü (39'dan beri her sürüm için bir satır, TR/EN, tarihli); oyunu daha önce açmış biri yeni sürümle ilk kez geldiğinde BETA satırında bir kez "Oyun güncellendi: sürüm 46. Yenilikler" yazar (`localStorage.qsor-ver`). p6/tdocs.js artık simgelerin `<head>`'de olduğunu, sürüm etiketini ve yenilikler listesini de denetliyor.
- Aksesuar türleri (TA3HX: "duplexer triplexer gibi tanımlayıcı iyi olur, görseller hâlâ eksik"): çekmecede her aksesuarın açıklaması türüyle başlıyor — Duplexer (iki bant ayırıcı), Triplexer (üç bant ayırıcı), SWR/güç metre, Koaks anahtarı, Yönlendirici; T adaptörünün metni zaten "T adaptörü" ile başlıyor. Bant ayırıcı simgesinde çıkış sayısı kadar soket ve DUP/TRI yazısı. TA3HX'in gördüğü ekran canlıdaki v45'ti; T ve anahtar simgeleri bu sürümle (v46) yayına çıkıyor.
- Test: `AUDIT/tests/20261211T165730Z.txt` → hata yok (günlük görev 8/8).
