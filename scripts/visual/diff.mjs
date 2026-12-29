// Pixel-compares two folders of screenshots (shoot.mjs), threshold 0.
//
// node scripts/visual/diff.mjs <before> <after> <diffOut>
//
// Writes a diff image of every frame that differs and `_result.json`.
import fs from 'node:fs';
import path from 'node:path';
import { setImmediate } from 'node:timers/promises';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

const [before, after, out] = process.argv.slice(2);
if (!before || !after || !out) {
  console.error('usage: node scripts/visual/diff.mjs <before> <after> <out>');
  process.exit(1);
}
fs.mkdirSync(out, { recursive: true });

const files = fs.readdirSync(before).filter((file) => file.endsWith('.png'));
const result = { compared: 0, identical: 0, different: [], missing: [] };
for (const file of files) {
  const afterFile = path.join(after, file);
  if (!fs.existsSync(afterFile)) {
    result.missing.push(file);
    continue;
  }

  result.compared += 1;
  const beforeData = fs.readFileSync(path.join(before, file));
  const afterData = fs.readFileSync(afterFile);
  if (beforeData.equals(afterData)) {
    result.identical += 1;
    continue;
  }

  // zlib frees its memory in the event loop: without a pause a few thousand
  // frames take all the memory of the machine.
  await setImmediate();
  const a = PNG.sync.read(beforeData);
  const b = PNG.sync.read(afterData);
  if (a.width !== b.width || a.height !== b.height) {
    result.different.push({
      file,
      reason: `size ${a.width}x${a.height} vs ${b.width}x${b.height}`,
    });
    continue;
  }

  const diff = new PNG({ width: a.width, height: a.height });
  const pixels = pixelmatch(a.data, b.data, diff.data, a.width, a.height, {
    threshold: 0,
    includeAA: true,
  });
  if (pixels === 0) {
    result.identical += 1;
  } else {
    result.different.push({ file, pixels });
    fs.writeFileSync(path.join(out, file), PNG.sync.write(diff));
  }
}

fs.writeFileSync(
  path.join(out, '_result.json'),
  JSON.stringify(result, null, 2),
);
console.log(
  `compared ${result.compared}, identical ${result.identical}, different ${result.different.length}, missing ${result.missing.length}`,
);
result.different.forEach((entry) =>
  console.log(' ', entry.file, entry.pixels ?? entry.reason),
);
