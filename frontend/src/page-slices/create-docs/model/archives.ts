import { zipSync } from "fflate";

export type Entries = Record<string, Uint8Array>;
export type Archive = "zip" | "rar" | "7z";

const crcTable = Uint32Array.from({ length: 256 }, (_, byte) => {
  let crc = byte;
  for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  return crc;
});

function crc32(bytes: Uint8Array): number {
  let crc = -1;
  for (const byte of bytes) crc = crcTable[(crc ^ byte) & 255] ^ (crc >>> 8);
  return (crc ^ -1) >>> 0;
}

function little(value: number, length = 4): number[] {
  return Array.from({ length }, (_, i) => Math.floor(value / 256 ** i) & 255);
}

function vint(value: number): number[] {
  return value < 128 ? [value] : [(value & 127) | 128, ...vint(value >>> 7)];
}

function rarBlock(fields: number[]): Uint8Array {
  const header = new Uint8Array([...vint(fields.length), ...fields]);
  return new Uint8Array([...little(crc32(header)), ...header]);
}

function rar(files: Entries): Uint8Array[] {
  const parts = [new Uint8Array([82, 97, 114, 33, 26, 7, 1, 0]), rarBlock([1, 0, 0])];
  for (const [name, data] of Object.entries(files)) {
    const path = new TextEncoder().encode(name);
    const size = vint(data.length);
    parts.push(rarBlock([2, 2, ...size, 4, ...size, 32, ...little(crc32(data)), 0, 0, ...vint(path.length), ...path]), data);
  }
  return [...parts, rarBlock([5, 0, 0])];
}

function sevenNumber(value: number): number[] {
  if (value < 128) return [value];
  return [0xf0, ...little(value)];
}

function bitset(flags: boolean[]): Uint8Array {
  const bits = new Uint8Array(Math.ceil(flags.length / 8));
  flags.forEach((set, index) => {
    if (set) bits[index >> 3] |= 128 >> (index % 8);
  });
  return bits;
}

function sevenZip(files: Entries): Uint8Array[] {
  const all = Object.values(files);
  const data = all.filter(bytes => bytes.length);
  const empty = all.length - data.length;
  const flags = empty ? [
    14, ...sevenNumber(Math.ceil(all.length / 8)), ...bitset(all.map(bytes => !bytes.length)),
    15, ...sevenNumber(Math.ceil(empty / 8)), ...bitset(new Array<boolean>(empty).fill(true)),
  ] : [];
  const count = sevenNumber(data.length);
  const sizes = data.flatMap(bytes => sevenNumber(bytes.length));
  const folders = data.flatMap(() => [1, 1, 0]);
  const names = Object.keys(files).join("\0") + "\0";
  const encoded = Array.from({ length: names.length }, (_, i) => little(names[i].codePointAt(0) ?? 0, 2)).flat();
  const header = new Uint8Array([
    1, 4, 6, 0, ...count, 9, ...sizes, 0,
    7, 11, ...count, 0, ...folders, 12, ...sizes, 10, 1,
    ...data.flatMap(bytes => little(crc32(bytes))), 0, 8, 0, 0,
    5, ...sevenNumber(all.length), ...flags, 17, ...sevenNumber(encoded.length + 1), 0, ...encoded, 0, 0,
  ]);
  const offset = data.reduce((sum, bytes) => sum + bytes.length, 0);
  const start = new Uint8Array([...little(offset, 8), ...little(header.length, 8), ...little(crc32(header))]);
  const signature = new Uint8Array([55, 122, 188, 175, 39, 28, 0, 4, ...little(crc32(start))]);
  return [signature, start, ...data, header];
}

export function archive(files: Entries, format: Archive): Blob {
  if (format === "zip") return new Blob([new Uint8Array(zipSync(files))], { type: "application/zip" });
  const parts = format === "rar" ? rar(files) : sevenZip(files);
  return new Blob(parts.map(bytes => new Uint8Array(bytes)), { type: "application/octet-stream" });
}
