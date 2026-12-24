// Runs the `Static CSS/Bench` story of static Storybook builds in Chromium
// and prints the median mount and re-render times, ms. Builds take turns, so
// that a slower moment of the machine doesn't favor one of them.
//
// node scripts/visual/bench.mjs <label>=<storybookDir> … [--rounds=3]
import http from 'node:http';
import handler from 'serve-handler';
import { chromium } from 'playwright-core';

const args = process.argv.slice(2);
const options = Object.fromEntries(
  args
    .filter((arg) => arg.startsWith('--'))
    .map((arg) => arg.slice(2).split('=')),
);
const builds = args
  .filter((arg) => !arg.startsWith('--'))
  .map((arg) => {
    const [label, dir] = arg.split('=');
    return { label, dir };
  });
if (!builds.length) {
  console.error('usage: node scripts/visual/bench.mjs <label>=<storybookDir> …');
  process.exit(1);
}

const serve = (dir) =>
  new Promise((resolve) => {
    const server = http.createServer((request, response) =>
      handler(request, response, { public: dir, cleanUrls: false }),
    );
    server.listen(0, '127.0.0.1', () => resolve(server));
  });

const browser = await chromium.launch();
const servers = await Promise.all(builds.map(({ dir }) => serve(dir)));
const results = Object.fromEntries(builds.map(({ label }) => [label, []]));

for (let round = 0; round < Number(options.rounds ?? 3); round++) {
  for (const [index, { label }] of builds.entries()) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const { port } = servers[index].address();
    await page.goto(
      `http://127.0.0.1:${port}/iframe.html?id=static-css-bench--components&viewMode=story`,
    );
    await page.waitForFunction(
      () => document.querySelector('#bench')?.textContent?.startsWith('done'),
      null,
      { timeout: 300000 },
    );
    results[label].push(await page.evaluate(() => window.bothubBench));
    await page.close();
  }
}

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
};
const rows = Object.keys(results[builds[0].label][0]).flatMap((name) =>
  ['mount', 'update'].map((phase) => ({
    case: `${name} ${phase}`,
    ...Object.fromEntries(
      builds.map(({ label }) => [
        label,
        Number(median(results[label].map((run) => run[name][phase])).toFixed(1)),
      ]),
    ),
  })),
);
console.table(rows);

await browser.close();
servers.forEach((server) => server.close());
