import { renderToPipeableStream } from 'react-server-dom-webpack/server';
import { PassThrough } from 'stream';
import { text } from 'stream/consumers';
import { elements } from './elements';

/** The element as the data a server component sends to the browser. */
async function render(
  element: React.ReactElement,
): Promise<{ flight?: string; error?: string }> {
  let error: string | undefined;
  const stream = renderToPipeableStream(
    element,
    {},
    {
      onError: (reason: unknown) => {
        error ??= reason instanceof Error ? reason.stack : String(reason);
      },
    },
  ).pipe(new PassThrough());
  const flight = await text(stream);

  return error === undefined ? { flight } : { error };
}

// Runs under `node --conditions react-server`.
Promise.all(
  Object.entries(elements).map(async ([name, element]) => [
    name,
    await render(element),
  ]),
).then((results) =>
  process.stdout.write(JSON.stringify(Object.fromEntries(results))),
);
