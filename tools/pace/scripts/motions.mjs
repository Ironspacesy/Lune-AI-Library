/**
 * Unpack PACE's original exercise drawings before Vite copies public assets.
 * motions.br64 is Brotli-compressed UTF-8, one cropped SVG per line, encoded
 * as base64. Lines 2n and 2n+1 hold the two poses for exercise n (zero based).
 * Only Node built-ins are required. Paths are relative to this file.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { brotliDecompressSync } from 'node:zlib';
import assert from 'node:assert/strict';

const output = new URL('../public/motions/', import.meta.url);
const archive = readFileSync(new URL('./motions.br64', import.meta.url), 'ascii');
const drawings = brotliDecompressSync(Buffer.from(archive, 'base64'), { maxOutputLength: 4_000_000 });
assert.equal(createHash('sha256').update(drawings).digest('hex'),
  '482ec0d3c38ab0088ae4d7c16127d875f033d6fedbd699f8c3bbb8ea4bc1e409',
  'Exercise artwork checksum mismatch');

const images = drawings.toString('utf8').split('\n');
assert.equal(images.length, 248);
mkdirSync(output, { recursive: true });
for (const [i, svg] of images.entries()) {
  const frame = /^<svg width="\d+" height="\d+" viewBox="[^"]+"/.exec(svg)?.[0];
  assert(frame && svg.endsWith('</svg>'));
  if (i % 2 === 1) {
    assert(images[i - 1].startsWith(frame), 'Both poses must use the same camera');
    assert.notEqual(images[i - 1], svg);
  }
  const file = Math.floor(i / 2) + (i % 2 ? '-b.svg' : '.svg');
  writeFileSync(new URL(file, output), svg);
}
console.log('PACE · prepared 124 illustrated exercises');
