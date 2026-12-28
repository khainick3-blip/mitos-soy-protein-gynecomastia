# mitos-soy-protein-gynecomastia

Kod untuk video pendek 1080x1920 dalam Bahasa Melayu. Animasi dilukis dengan Node (`@napi-rs/canvas`), muzik dan campuran bunyi dengan Python.

| Folder | Video | Status |
|---|---|---|
| `video-soya/` | Mitos soy protein dan gyno | Siap |
| `video-soya/kucing/` | Soy protein lawan kucing | Dalam pembuatan |
| `video-soya/whey/` | Kenapa budak gym pilih soy protein, bukan whey | Animasi siap, belum ada suara |
| `video-puting/` | Kenapa lelaki ada puting | Siap |

## Yang tiada dalam repo ini

Watak Bob Lee dan gambar pek (`rig/`, `rig_ubah/`), `bob.mjs`, `mulut.py`, `fonem.py`, rakaman suara dan video siap tidak disertakan. `video-soya` tidak boleh dirender tanpa fail tersebut.

## Guna

```
npm install          # dalam video-soya/ atau video-puting/
node render.mjs keluar.mp4
```

Perlu juga `ffmpeg`, `fluidsynth` dan Python (`numpy`, `scipy`, `soundfile`, `mido`).

## Lesen bahan luar

Lihat `video-soya/kucing/lesen/`. Gerak sari kata diadaptasi daripada captions.js (MIT). Kesan bunyi daripada sfx-kit, SoundKit dan Cat Meows (CC0).
