import fs from 'fs'; import { feature } from 'topojson-client';
const w = JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-10m.json')); const f = feature(w, w.objects.countries).features.find(f => f.properties.name === 'Malaysia');
const area = r => Math.abs(r.reduce((a, [x, y], i) => { const [u, v] = r[(i + 1) % r.length]; return a + x * v - u * y; }, 0) / 2);
const pen = f.geometry.coordinates.map(p => p[0]).filter(r => r[0][0] < 105).sort((a, b) => area(b) - area(a)).slice(0, 4);
const X = pen.flat().map(p => p[0]), Y = pen.flat().map(p => p[1]); const b = [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)];
const k = 700 / (b[3] - b[1]); const pr = ([x, y]) => [+((x - b[0]) * k * Math.cos(4 * Math.PI / 180)).toFixed(1), +((b[3] - y) * k).toFixed(1)];
fs.writeFileSync('src/map.json', JSON.stringify({ rings: pen.map(r => r.map(pr)), krau: pr([102.2, 3.75]), size: pr([b[2], b[1]]) })); console.log(pen.map(r => r.length), pr([102.2, 3.75]), pr([b[2], b[1]]));
