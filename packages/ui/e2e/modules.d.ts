// The parts of these packages the e2e tests use: they ship no types.

declare module 'serve-handler' {
  import type { IncomingMessage, ServerResponse } from 'node:http';

  export default function handler(
    request: IncomingMessage,
    response: ServerResponse,
    config?: { public?: string; cleanUrls?: boolean },
  ): Promise<void>;
}

declare module 'pixelmatch' {
  export default function pixelmatch(
    a: Uint8Array,
    b: Uint8Array,
    output: Uint8Array | null,
    width: number,
    height: number,
    options?: { threshold?: number; includeAA?: boolean },
  ): number;
}

declare module 'pngjs' {
  export class PNG {
    constructor(options: { width: number; height: number });

    width: number;

    height: number;

    data: Buffer;

    static sync: {
      read(buffer: Buffer): PNG;
      write(png: PNG): Buffer;
    };
  }
}
