import React, { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Avatar } from '@/ui/components/avatar';
import { Badge, BadgeVariant } from '@/ui/components/badge';
import { Button, ButtonVariant } from '@/ui/components/button';
import { Checkbox } from '@/ui/components/checkbox';
import { Chip } from '@/ui/components/chip';
import { Link } from '@/ui/components/link';
import { Loader } from '@/ui/components/loader';
import { Radio } from '@/ui/components/radio';
import { Switch } from '@/ui/components/switch';
import { Tab } from '@/ui/components/tab';
import { TextField } from '@/ui/components/text-field';
import { AIIcon } from '@/ui/icons';
import { Divider } from '@/ui/components/divider';
import { Skeleton } from '@/ui/components/skeleton';
import { Typography, TypographyVariant } from '@/ui/components/typography';
import { BothubUIProvider } from '@/ui/provider';
import { BothubStyleSheetManager } from '@/ui/styles';

// Mount and re-render times of the components styled with SCSS modules, for
// a comparison of two production Storybook builds in Chromium. The results
// are in `window.bothubBench` and in `#bench` once it starts with `done`; see
// docs/scss-modules.md.

const COUNT = 1000;
const RUNS = 15;

const typographyVariants: TypographyVariant[] = [
  'h3',
  'body-m-medium',
  'body-s-regular',
  'body-l-semibold',
];
const badgeVariants: BadgeVariant[] = ['info', 'blue', 'success', 'critic'];
const buttonVariants: ButtonVariant[] = [
  'primary',
  'secondary',
  'primary-outline',
  'text',
];

type Case = (tick: number) => React.ReactNode;

const cases: Record<string, Case> = {
  Typography: (tick) =>
    Array.from({ length: COUNT }, (_, index) => (
      <Typography
        key={index}
        variant={typographyVariants[(index + tick) % typographyVariants.length]}
        align={(index + tick) % 3 === 0 ? 'center' : 'left'}
      >
        text {index}
      </Typography>
    )),
  Badge: (tick) =>
    Array.from({ length: COUNT }, (_, index) => (
      <Badge
        key={index}
        variant={badgeVariants[(index + tick) % badgeVariants.length]}
        brick={(index + tick) % 2 === 0}
      >
        badge
      </Badge>
    )),
  Skeleton: (tick) =>
    Array.from({ length: COUNT }, (_, index) => (
      <Skeleton
        key={index}
        width={20 + ((index + tick) % 50)}
        variant={(index + tick) % 2 ? 'rounded' : 'circular'}
      />
    )),
  Icon: (tick) =>
    Array.from({ length: COUNT }, (_, index) => (
      <AIIcon
        key={index}
        size={16 + ((index + tick) % 3) * 4}
      />
    )),
  Avatar: (tick) =>
    Array.from({ length: COUNT }, (_, index) => (
      <Avatar
        key={index}
        size={24 + ((index + tick) % 3) * 8}
        alt=""
      />
    )),
  Link: (tick) =>
    Array.from({ length: COUNT }, (_, index) => (
      <Link
        key={index}
        href="/page"
        style={{ opacity: (tick % 2) + 0.5 }}
      >
        link {index}
      </Link>
    )),
  Chip: (tick) =>
    Array.from({ length: COUNT }, (_, index) => (
      <Chip
        key={index}
        variant={(index + tick) % 2 ? 'default' : 'input'}
      >
        chip {index}
      </Chip>
    )),
  Loader: (tick) =>
    Array.from({ length: COUNT }, (_, index) => (
      <Loader
        key={index}
        className={(index + tick) % 2 ? 'a' : 'b'}
      />
    )),
  Divider: (tick) =>
    Array.from({ length: COUNT }, (_, index) => (
      <Divider
        key={index}
        style={{ opacity: (tick % 2) + 0.5 }}
      />
    )),
  Button: (tick) =>
    Array.from({ length: COUNT }, (_, index) => (
      <Button
        key={index}
        variant={buttonVariants[(index + tick) % buttonVariants.length]}
        size={(index + tick) % 2 ? 'small' : 'md'}
        startIcon={index % 4 === 0 ? <AIIcon /> : undefined}
      >
        button
      </Button>
    )),
  Checkbox: (tick) =>
    Array.from({ length: COUNT }, (_, index) => (
      <Checkbox
        key={index}
        checked={(index + tick) % 2 === 0}
        label="checkbox"
        readOnly
      />
    )),
  Radio: (tick) =>
    Array.from({ length: COUNT }, (_, index) => (
      <Radio
        key={index}
        checked={(index + tick) % 2 === 0}
        label="radio"
        readOnly
      />
    )),
  Switch: (tick) =>
    Array.from({ length: COUNT }, (_, index) => (
      <Switch
        key={index}
        value={(index + tick) % 2 === 0}
        label="switch"
      />
    )),
  Tab: (tick) =>
    Array.from({ length: COUNT }, (_, index) => (
      <Tab
        key={index}
        active={(index + tick) % 3 === 0}
      >
        tab
      </Tab>
    )),
  TextField: (tick) =>
    Array.from({ length: COUNT }, (_, index) => (
      <TextField
        key={index}
        value={`value ${index}`}
        error={(index + tick) % 5 === 0}
        disabled={(index + tick) % 7 === 0}
        readonly
      />
    )),
};

const median = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
};

interface CaseResult {
  mount: number;
  update: number;
}

async function runCase(render: Case): Promise<CaseResult> {
  const mounts: number[] = [];
  const updates: number[] = [];

  for (let run = 0; run < RUNS; run++) {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const tree = (tick: number) => (
      <BothubStyleSheetManager variant="main">
        <BothubUIProvider disableGlobalStyle>{render(tick)}</BothubUIProvider>
      </BothubStyleSheetManager>
    );

    // Render and the style and layout work it causes (reading the layout).
    let start = performance.now();
    flushSync(() => root.render(tree(0)));
    container.getBoundingClientRect();
    mounts.push(performance.now() - start);

    start = performance.now();
    flushSync(() => root.render(tree(1)));
    container.getBoundingClientRect();
    updates.push(performance.now() - start);

    root.unmount();
    container.remove();
    // eslint-disable-next-line no-await-in-loop
    await new Promise((resolve) => {
      setTimeout(resolve, 0);
    });
  }

  // The first runs warm the code and the style caches up.
  return { mount: median(mounts.slice(3)), update: median(updates.slice(3)) };
}

declare global {
  interface Window {
    bothubBench?: Record<string, CaseResult>;
  }
}

const Bench: React.FC = () => {
  const [results, setResults] = useState<Record<string, CaseResult> | null>(
    null,
  );

  useEffect(() => {
    (async () => {
      const output: Record<string, CaseResult> = {};
      // eslint-disable-next-line no-restricted-syntax
      for (const [name, render] of Object.entries(cases)) {
        // eslint-disable-next-line no-await-in-loop
        output[name] = await runCase(render);
      }
      window.bothubBench = output;
      setResults(output);
    })();
  }, []);

  return (
    <pre id="bench">
      {results ? `done\n${JSON.stringify(results, null, 2)}` : 'running'}
    </pre>
  );
};

export const Components: StoryObj<typeof Bench> = {
  render: () => <Bench />,
};

export default {
  title: 'Static CSS/Bench',
  component: Bench,
} as Meta<typeof Bench>;
