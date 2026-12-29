// Screenshots every story of a static Storybook build, for a pixel diff of
// two builds (diff.mjs). See packages/ui/docs/scss-modules.md.
//
// node scripts/visual/shoot.mjs <storybookDir> <outDir>
//   [--only=<id prefix>,…]   only these stories
//   [--matrix=<id prefix>,…] stories shot in both themes, at 1280/900/375 px
//                            and mid-animation too (default: static-css-)
//   [--skip=<id prefix>,…]   stories not shot (default: static-css-bench, its
//                            timings differ on every run)
//   [--settle=250]           ms to wait after the fonts before a shot
//   [--concurrency=4]
//   [--scrollbars]           paint scrollbars (headless Chromium hides them,
//                            and a full-page capture paints none): the
//                            viewport grows to the page height instead, which
//                            changes vh-sized layouts, so it's a separate run
//
// Interactive states: an element with `data-vr-state="hover"` (any of hover,
// focus, focus-visible, focus-within, active, visited; several separated by
// spaces) is shot with these pseudo-classes forced, as in the DevTools
// `:hov` panel. With `data-vr-target="<selector>"` the states are forced on the
// matching descendants instead, for parts the props don't reach.
//
// Chromium: npx playwright-core install chromium
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import handler from 'serve-handler';
import { chromium } from 'playwright-core';

const [storybookDir, outDir, ...rest] = process.argv.slice(2);
if (!storybookDir || !outDir) {
  console.error('usage: node scripts/visual/shoot.mjs <storybookDir> <outDir>');
  process.exit(1);
}
const options = Object.fromEntries(
  rest
    .map((arg) => arg.replace(/^--/, '').split('='))
    .map(([key, value]) => [key, value ?? true]),
);
const matrixPrefixes = String(options.matrix ?? 'static-css-').split(',');
fs.mkdirSync(outDir, { recursive: true });

const index = JSON.parse(
  fs.readFileSync(path.join(storybookDir, 'index.json'), 'utf8'),
);
const skipPrefixes = String(options.skip ?? 'static-css-bench').split(',');
let stories = Object.values(index.entries).filter(
  (entry) =>
    entry.type === 'story' &&
    !skipPrefixes.some((prefix) => entry.id.startsWith(prefix)),
);
if (options.only) {
  const prefixes = String(options.only).split(',');
  stories = stories.filter((story) =>
    prefixes.some((prefix) => story.id.startsWith(prefix)),
  );
}

const jobs = stories.flatMap((story) => {
  const inMatrix = matrixPrefixes.some((prefix) => story.id.startsWith(prefix));
  const modes = inMatrix ? ['dark', 'light'] : ['dark'];
  const widths = inMatrix ? [1280, 900, 375] : [1280];
  const frames = inMatrix ? ['static', 'anim500'] : ['static'];
  return modes.flatMap((mode) =>
    widths.flatMap((width) =>
      frames.map((frame) => ({ story, mode, width, frame })),
    ),
  );
});

const server = http.createServer((request, response) =>
  handler(request, response, { public: storybookDir, cleanUrls: false }),
);
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const baseUrl = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch(
  options.scrollbars ? { ignoreDefaultArgs: ['--hide-scrollbars'] } : {},
);
const context = await browser.newContext({ deviceScaleFactor: 1 });
const errors = {};
let done = 0;

// Forces the pseudo-classes of `data-vr-state`; they hold while the returned
// session is attached.
async function forceStates(page) {
  if (!(await page.locator('[data-vr-state]').count())) {
    return null;
  }
  const client = await page.context().newCDPSession(page);
  await client.send('DOM.enable');
  await client.send('CSS.enable');
  const { root } = await client.send('DOM.getDocument', { depth: 0 });
  const { nodeIds } = await client.send('DOM.querySelectorAll', {
    nodeId: root.nodeId,
    selector: '[data-vr-state]',
  });
  for (const nodeId of nodeIds) {
    const { attributes } = await client.send('DOM.getAttributes', { nodeId });
    const attribute = (name) => {
      for (let i = 0; i < attributes.length; i += 2) {
        if (attributes[i] === name) {
          return attributes[i + 1];
        }
      }
      return undefined;
    };
    const states = attribute('data-vr-state').split(/\s+/).filter(Boolean);
    const target = attribute('data-vr-target');
    const targets = target
      ? (
          await client.send('DOM.querySelectorAll', {
            nodeId,
            selector: target,
          })
        ).nodeIds
      : [nodeId];
    for (const targetId of targets) {
      await client.send('CSS.forcePseudoState', {
        nodeId: targetId,
        forcedPseudoClasses: states,
      });
    }
  }
  return client;
}

async function shoot({ story, mode, width, frame }) {
  const page = await context.newPage();
  await page.setViewportSize({ width, height: 800 });
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(String(error)));
  const globals =
    mode === 'light' ? '&globals=backgrounds.value:!hex(FFFFFF)' : '';
  await page.goto(
    `${baseUrl}/iframe.html?id=${story.id}&viewMode=story${globals}`,
    { waitUntil: 'networkidle', timeout: 30000 },
  );
  await page
    .waitForFunction(
      () => document.querySelector('#storybook-root')?.childElementCount > 0,
      null,
      { timeout: 8000 },
    )
    .catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(Number(options.settle ?? 250));
  const states = await forceStates(page);
  if (states) {
    // Transitions to the forced states.
    await page.waitForTimeout(400);
  }
  if (frame === 'anim500') {
    // CSS animations stopped at the same moment in both builds.
    await page.evaluate(() =>
      document.getAnimations().forEach((animation) => {
        animation.pause();
        animation.currentTime = 500;
      }),
    );
  }

  if (options.scrollbars) {
    const height = await page.evaluate(() =>
      Math.ceil(document.documentElement.scrollHeight),
    );
    if (height > 800) {
      await page.setViewportSize({ width, height: Math.min(height, 16000) });
      await page.waitForTimeout(300);
    }
  }

  const file = path.join(
    outDir,
    `${story.id}__${mode}__${width}__${frame}.png`,
  );
  await page.screenshot({
    path: file,
    fullPage: !options.scrollbars,
    animations: frame === 'anim500' ? 'allow' : 'disabled',
  });
  await states?.detach();
  if (pageErrors.length) {
    errors[path.basename(file)] = pageErrors;
  }
  await page.close();
  done += 1;
  if (done % 50 === 0) {
    console.log(`${done}/${jobs.length}`);
  }
}

const queue = [...jobs];
await Promise.all(
  Array.from({ length: Number(options.concurrency ?? 4) }, async () => {
    while (queue.length) {
      const job = queue.shift();
      try {
        await shoot(job);
      } catch (error) {
        errors[`${job.story.id}__${job.mode}__${job.width}__${job.frame}`] = [
          String(error),
        ];
      }
    }
  }),
);

fs.writeFileSync(
  path.join(outDir, '_errors.json'),
  JSON.stringify(errors, null, 2),
);
console.log(
  `shots: ${jobs.length}, with page errors: ${Object.keys(errors).length}`,
);
await browser.close();
server.close();
