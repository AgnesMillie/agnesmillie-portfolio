import { crc32, deflateSync } from "node:zlib";
import { createRandom } from "../lib/random.ts";

/** Textura de papel: PNG de 2 bits, com quatro níveis de transparência. */
export function grainPng(size = 128): Buffer {
  const random = createRandom(7);
  const stride = size / 4;
  const pixels = Buffer.alloc((stride + 1) * size);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const value = random();
      const level = value > 0.965 ? 3 : value > 0.78 ? 2 : value > 0.45 ? 1 : 0;
      pixels[y * (stride + 1) + 1 + (x >> 2)]! |= level << (6 - 2 * (x % 4));
    }
  }
  const chunk = (type: string, data: Buffer): Buffer => {
    const body = Buffer.concat([Buffer.from(type, "latin1"), data]);
    const [length, checksum] = [Buffer.alloc(4), Buffer.alloc(4)];
    length.writeUInt32BE(data.length);
    checksum.writeUInt32BE(crc32(body));
    return Buffer.concat([length, body, checksum]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([2, 3, 0, 0, 0], 8);
  const ink = [64, 58, 44];
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", header),
    chunk("PLTE", Buffer.from([...ink, ...ink, ...ink, ...ink])),
    chunk("tRNS", Buffer.from([0, 6, 13, 30])),
    chunk("IDAT", deflateSync(pixels, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
