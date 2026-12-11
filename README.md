# QSO Ready Game

**Play: https://qsoready.aprsagent.com** · Free and open source (MIT) · Türkçe / English

> **Beta.** The game is still in development and has known issues. Please [report what you find](https://github.com/TA3HRJ/qso-ready-game/issues).
>
> **Beta sürüm.** Oyun henüz geliştiriliyor ve bilinen sorunları var. Gördüğünüz hataları [buradan bildirin](https://github.com/TA3HRJ/qso-ready-game/issues).

QSO Ready Game is a ham radio station-building game. Pick a radio, a power supply and an antenna, plug the cables into the right sockets, and get on the air: power budget, SWR, duplexers and coax switches, USB/CAT control, logging, network remote control and a daily "find the fault" puzzle. It is realistic but game-like, in the spirit of Lego Technic.

**QSO Ready Game**, bir amatör telsiz istasyonu kurma oyunudur. Telsizi, güç kaynağını ve anteni seç, kabloları doğru soketlere tak ve yayına çık: güç bütçesi, SWR, duplexer ve koaks anahtarı, USB/CAT kontrol, log akışı, ağ üzerinden uzaktan kontrol ve günlük "arızayı bul" bulmacası. Gerçekçi ama oyun gibi.

## Run it / Çalıştır

The game is one static HTML file, no server needed.

```bash
git clone https://github.com/TA3HRJ/qso-ready-game
cd qso-ready-game
python3 -m http.server -d docs 8000   # then open http://localhost:8000
```

## Build / Derle

`qsoready/src/head.html`, `head.js` and `tail.js` are the sources. `build.py` joins them with the device data and writes `qsoready/qso-ready.html` and `docs/index.html` (the page served at qsoready.aprsagent.com).

```bash
cd qsoready
cat src/head.js src/tail.js > src/game.js
python3 build.py ../shackvault/out
```

## Tests / Testler

`AUDIT/test-all.sh` runs the whole regression suite (Playwright, Node) and writes a timestamped log to `AUDIT/tests/`. It fails loudly if a section crashes. `AUDIT/LOG.md` records every change and every known limit; `AUDIT/PROTOKOL.md` is the working protocol.

## Data: TA3HX ShackVault

`shackvault/out/ShackVault.json` (TA3HX ShackVault) is the device database (radios, supplies, antennas, cables, adapters). The honesty rule: a value that is not read from a real source is stored as `verified: false` with a `verify` note, and the game and `AUDIT/LOG.md` say so. Please do not "fix" a value without a source.

## Contribute / Katkı

Contributions are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md). Ways to help:

- Report a bug or a confusing screen (use the report button in the game or open an issue).
- Verify a device value against its manual and send the source.
- Add a device, a mission or a translation.
- Share the game with other operators and clubs.

## Support / Destek

The project is free. The best support is playing, reporting, verifying data and sending pull requests. If you want to support the work financially, a sponsorship link will be added here by the maintainer.

## License and notices

Code and data structure: [MIT](LICENSE). The page uses system fonts only and makes no third-party requests. Its look follows the aprsagent.com site family (`qsoready/assets/family.css`, the APRS-Agent mark in `qsoready/assets/`). Specifications come from public manuals and product pages (cited per value in the data). The licence grants no rights in the brand and model names in the data.

## Trademarks and disclaimer

Brand, product, organisation and company names in this game (e.g. Icom, Yaesu, Kenwood, AnyTone, Diamond, Comet, Digirig) may be trademarks or registered trademarks of their respective owners and are used only for identification.

Names shown with ® in their owner's own documents (checked 2026-12-11): Icom® (Icom Incorporated, Japan), AnyTone® (Qixiang Electron Science & Technology Co., Ltd.), Powerpole® (Anderson Power Products, Inc.), Ham Radio Deluxe® (HRD Software, LLC). Other names carry no sign here because no such evidence was found, not because they are unregistered. This project is not affiliated with, endorsed, approved or sponsored by any organisation or manufacturer named. The licence grants no rights in these names.

- Setting up an amateur radio station and transmitting requires a licence: in Türkiye the Amateur Radio Certificate and callsign issued by the Directorate General of Coastal Safety (Kıyı Emniyeti Genel Müdürlüğü, KEGM), elsewhere a licence from your country's authority. Listening alone needs no licence. This game is an educational simulation and does not replace a licence. For a real installation, follow the regulations in force and the manufacturer's instructions. Exam prep (Türkiye): https://sinav.aprsagent.com/
- This is a game, not an installation manual for a real station. Device values are compiled from the ShackVault catalogue and manufacturer documents; unverified values are marked as such. Transcription errors are possible; check the device manual before you build.
- Electrical and antenna work carries real danger. Staying within your licence, the band plan and safety rules (fuse, polarity) is your responsibility.
- Device drawings are representative, not product photographs.
- External links lead to third-party sites; this project is not responsible for their content.
- Information is provided "as is", without any warranty of accuracy, completeness or fitness for a particular purpose, and no liability is accepted for any damage arising from its use.
