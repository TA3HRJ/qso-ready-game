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

## Data: ShackVault

`shackvault/out/ShackVault.json` is the device database (radios, supplies, antennas, cables, adapters). The honesty rule: a value that is not read from a real source is stored as `verified: false` with a `verify` note, and the game and `AUDIT/LOG.md` say so. Please do not "fix" a value without a source.

## Contribute / Katkı

Contributions are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md). Ways to help:

- Report a bug or a confusing screen (use the 🐞 button in the game or open an issue).
- Verify a device value against its manual and send the source.
- Add a device, a mission or a translation.
- Share the game with other operators and clubs.

## Support / Destek

The project is free. The best support is playing, reporting, verifying data and sending pull requests. If you want to support the work financially, a sponsorship link will be added here by the maintainer.

## License and notices

Code and data structure: [MIT](LICENSE). Fonts (Nunito, Chakra Petch, Share Tech Mono, Inter) are embedded in the page and licensed under the SIL Open Font License 1.1 (`qsoready/fonts/OFL-*.txt`); the page makes no third-party requests. Brand and model names belong to their owners and are used only to identify devices; there is no affiliation or endorsement by manufacturers. Specifications come from public manuals and product pages (cited per value in the data). QSO Ready Game is a game, not technical advice: follow the real device manual, and the fuse, polarity and licence rules, on real equipment.
