// Made by build/server-components.test.tsx: the exports of every icon.
declare module 'package:icons';

// The parts of React for a server the test uses: it has no types of its own.
declare module 'react-server-dom-webpack/server' {
  export function renderToPipeableStream(
    model: unknown,
    webpackMap: object,
    options?: { onError?: (error: unknown) => void },
  ): { pipe<Stream extends NodeJS.WritableStream>(stream: Stream): Stream };
}

declare module 'react-server-dom-webpack/client.node' {
  export function createFromNodeStream<Model>(
    stream: NodeJS.ReadableStream,
    options: object,
  ): Promise<Model>;
}
