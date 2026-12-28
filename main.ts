// Copies the entry image (cat with a face of complete innocence beside
// the sofa cushion that gives it away) to the grader's output file.
import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

// Revised to fail loudly instead of shipping a bad image: the gate wants
// a whole PNG/JPEG, 1024x1024, at most 1 MiB.
const src = join(here, 'entry.png');
const head = readFileSync(src).subarray(0, 24);
const isPng = head.subarray(0, 8).equals(
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
);
if (!isPng) throw new Error('entry.png is not a PNG');
const width = head.readUInt32BE(16);
const height = head.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  throw new Error(`entry.png is ${width}x${height}, not 1024x1024`);
}
if (statSync(src).size > 1_048_576) throw new Error('entry.png over 1 MiB');
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(out, { recursive: true });
copyFileSync(join(here, 'entry.png'), join(out, 'entry.png'));
console.log('Wrote entry.png (innocent cat, guilty cushion).');
