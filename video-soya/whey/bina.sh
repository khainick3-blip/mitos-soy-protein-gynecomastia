#!/bin/bash
# bina.sh nama : masa.json sedia ada -> mulut, bunyi, muzik, gambar, campuran akhir
set -e; cd "$(dirname "$0")"; mkdir -p hasil
python3 mulut.py; node peristiwa.mjs; python3 muzik.py; python3 campur.py
node render.mjs hasil/bisu.mp4 --crf 19
ffmpeg -v error -y -i hasil/bisu.mp4 -i campuran.wav -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest "hasil/$1.mp4"; rm hasil/bisu.mp4; ls -la "hasil/$1.mp4"
