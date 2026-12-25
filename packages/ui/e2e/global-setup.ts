import fs from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import handler from 'serve-handler';
import type { TestProject } from 'vitest/node';

declare module 'vitest' {
  export interface ProvidedContext {
    storybookUrl: string;
  }
}

/** Serves the Storybook build under test for the whole run. */
export default async function setup(project: TestProject) {
  const directory = path.resolve(
    process.env.STORYBOOK_DIR || 'storybook-static',
  );
  if (!fs.existsSync(path.join(directory, 'iframe.html'))) {
    throw new Error(
      `No static Storybook build in ${directory}: run \`yarn build:sb\` or set STORYBOOK_DIR to a build.`,
    );
  }

  const server = http.createServer((request, response) =>
    // `cleanUrls` would redirect iframe.html and drop the query.
    handler(request, response, { public: directory, cleanUrls: false }),
  );
  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', resolve);
  });
  const { port } = server.address() as AddressInfo;
  project.provide('storybookUrl', `http://127.0.0.1:${port}`);

  return () =>
    new Promise<void>((resolve) => {
      server.close(() => resolve());
      server.closeAllConnections();
    });
}
