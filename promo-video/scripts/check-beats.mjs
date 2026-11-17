import {readFileSync} from 'node:fs';

const buf = readFileSync(process.argv[2]);
const sr = buf.readUInt32LE(24);
const ch = buf.readUInt16LE(22);
const bits = buf.readUInt16LE(34);
let off = 12;
while (off < buf.length - 8) {
  const id = buf.toString('ascii', off, off + 4);
  const len = buf.readUInt32LE(off + 4);
  if (id === 'data') { off += 8; break; }
  off += 8 + len;
}
const n = Math.floor((buf.length - off) / (bits / 8) / ch);
const at = (i) => buf.readInt16LE(off + i * ch * 2) / 32768;
const rms = (t0, t1) => {
  const a = Math.max(0, Math.floor(t0 * sr));
  const b = Math.min(n, Math.floor(t1 * sr));
  let s = 0;
  for (let i = a; i < b; i++) s += at(i) * at(i);
  return Math.sqrt(s / Math.max(1, b - a));
};
const cuts = [3, 7, 11, 13, 15, 19, 23, 26];
console.log('cut(s)  before   after  ratio');
for (const t of cuts) {
  const b = rms(t - 0.18, t - 0.04);
  const a = rms(t, t + 0.12);
  console.log(t.toFixed(2).padStart(6), b.toFixed(3).padStart(7), a.toFixed(3).padStart(7), (a / (b || 1e-6)).toFixed(2).padStart(6));
}