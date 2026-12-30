// @vitest-environment node
import path from 'path';
import postcss from 'postcss';
import { beforeAll, describe, expect, test } from 'vitest';
import { AdaptiveOptions } from '@/ui/tests/adaptive';
import { getAdaptiveMediaRules, readRules } from '@/ui/tests/compiled-styles';
// The build pipeline of the package, the one Storybook and Vitest run too.
// eslint-disable-next-line import/no-relative-packages
import { compileScss } from '../../../build/scss';
import { messageFileTints } from './file/tints';
import { VIDEO_DEFAULT_ASPECT } from './video/utils';

// The compiled SCSS modules of MessageVideo, MessageMusic, MessageVoice and
// MessageFile.

const srcPath = path.resolve(__dirname, '../..');

const folders = [
  'video',
  'video/timeline',
  'video/volume',
  'video/speed',
  'music',
  'voice',
  'file',
] as const;

type Folder = (typeof folders)[number];

const modules = {} as Record<Folder, Awaited<ReturnType<typeof compileScss>>>;

beforeAll(async () => {
  await Promise.all(
    folders.map(async (folder) => {
      modules[folder] = await compileScss(
        path.join(__dirname, folder, 'styles.module.scss'),
        srcPath,
      );
    }),
  );
});

const normalizeMedia = (media: string): string =>
  media.replace(/\s*:\s*/g, ': ').replace(/\s+/g, ' ');

// The styles of the breakpoints, by the class.
const mediaRules: [Folder, string, AdaptiveOptions][] = [
  [
    'video',
    'button',
    {
      touch: 'width: 44px; height: 44px;',
    },
  ],
  [
    'video',
    'button-desktop',
    {
      touch: 'display: none;',
    },
  ],
  [
    'video',
    'speed-button',
    {
      touch: 'width: auto; min-width: 44px;',
    },
  ],
  [
    'video',
    'controls',
    {
      touch: 'flex-direction: column-reverse; gap: 0; padding: 32px 4px 0;',
    },
  ],
  [
    'video',
    'center',
    {
      touch: 'display: flex;',
    },
  ],
  [
    'video',
    'center-play',
    {
      touch: 'width: 56px; height: 56px;',
    },
  ],
  [
    'video',
    'big-play',
    {
      mobile: 'width: 56px; height: 56px; margin: -28px 0 0 -28px;',
    },
  ],
  [
    'video',
    'shade-controls',
    {
      touch: 'opacity: 1;',
    },
  ],
  [
    'video',
    'root',
    {
      mobile: `max-width: calc(70vh * var(--video-aspect, #{'${VIDEO_DEFAULT_ASPECT}'}));`,
    },
  ],
  [
    'video/timeline',
    'thumb',
    {
      touch: 'opacity: 1; transform: scale(1);',
    },
  ],
  [
    'video/volume',
    'slider',
    {
      touch: 'display: none;',
    },
  ],
  [
    'video/speed',
    'root',
    {
      touch: 'right: 8px; bottom: 72px; max-height: calc(100% - 80px);',
    },
  ],
  [
    'music',
    'root',
    {
      mobile: 'max-width: 100%; padding: 10px; gap: 10px;',
    },
  ],
  [
    'music',
    'with-cover',
    {
      tablet: 'max-width: 420px;',
    },
  ],
  [
    'music',
    'without-cover',
    {
      tablet: 'max-width: 100%;',
    },
  ],
  ...(['cover', 'icon-badge'] as const).map(
    (name): [Folder, string, AdaptiveOptions] => [
      'music',
      name,
      {
        mobile: 'width: 72px; height: 72px; border-radius: 8px;',
      },
    ],
  ),
  [
    'music',
    'skeleton-with-cover',
    {
      tablet: 'max-width: 420px;',
      mobile: 'max-width: 100%; height: 96px;',
    },
  ],
  [
    'music',
    'skeleton-without-cover',
    {
      tablet: 'max-width: 100%;',
      mobile: 'max-width: 100%; height: 72px;',
    },
  ],
];

/** The queries that aren't a breakpoint. */
const isOwnQuery = (media: string): boolean =>
  /prefers-reduced-motion|\(hover: hover\)/.test(media);

/** The selectors of a module in order, `<query> | <selector>` in a query. */
const listSelectors = (folder: Folder): string[] => {
  const selectors: string[] = [];
  postcss.parse(modules[folder].css).walkRules((rule) => {
    const parent = rule.parent as postcss.AtRule | postcss.Root;
    selectors.push(
      parent.type === 'atrule'
        ? `${normalizeMedia(parent.params)} | ${rule.selector}`
        : rule.selector,
    );
  });
  return selectors;
};

const touchQuery = 'only screen and (hover: none) and (pointer: coarse)';
const mobileQuery = '(max-width: 550px)';

describe('styles of the message media', () => {
  test('the media queries and their rules', () => {
    mediaRules.forEach(([folder, name, options]) => {
      const { css: cssText, classes } = modules[folder];
      const expected = getAdaptiveMediaRules(options);
      const label = `${folder} .${name}`;

      expect(expected.length, label).toBeGreaterThan(0);
      expect(
        readRules(cssText, `.${classes[name]}`).filter(
          ({ media }) => media !== '' && !isOwnQuery(media),
        ),
        label,
      ).toEqual(expected);
    });
  });

  test('no other media query of a breakpoint', () => {
    const covered = new Set(
      mediaRules.map(([folder, name]) => `.${modules[folder].classes[name]}`),
    );
    folders.forEach((folder) => {
      postcss.parse(modules[folder].css).walkAtRules('media', (rule) => {
        if (isOwnQuery(normalizeMedia(rule.params))) {
          return;
        }
        rule.walkRules(({ selector }) => {
          expect(covered.has(selector), `${folder} ${selector}`).toBe(true);
        });
      });
    });
  });

  test('touch and mobile rules win over the state classes', () => {
    const after = (folder: Folder, later: string, earlier: string) => {
      const selectors = listSelectors(folder);
      expect(selectors, `${folder} ${later}`).toContain(later);
      expect(selectors, `${folder} ${earlier}`).toContain(earlier);
      expect(
        selectors.lastIndexOf(later),
        `${folder}: ${later} after ${earlier}`,
      ).toBeGreaterThan(selectors.lastIndexOf(earlier));
    };

    after(
      'video',
      `${touchQuery} | .bh-message-video__controls`,
      '.bh-message-video__controls-full-screen',
    );
    after(
      'video',
      `${mobileQuery} | .bh-message-video`,
      '.bh-message-video__full-screen',
    );
    after(
      'video/speed',
      `${touchQuery} | .bh-message-video-speed`,
      '.bh-message-video-speed__full-screen',
    );
    ['with-cover', 'without-cover'].forEach((name) =>
      after(
        'music',
        `${mobileQuery} | .bh-message-music`,
        `.bh-message-music__${name}`,
      ),
    );
    // The state classes win over the base ones.
    after(
      'video',
      '.bh-message-video__controls-visible',
      '.bh-message-video__controls',
    );
    after(
      'video',
      '.bh-message-video__center-play',
      '.bh-message-video__button',
    );
    after(
      'video',
      '.bh-message-video__speed-button',
      '.bh-message-video__button',
    );
  });

  test('the :has() rules stand apart from those every browser has', () => {
    (['video', 'video/timeline'] as const).forEach((folder) => {
      const lists = listSelectors(folder)
        .filter((selector) => selector.includes(':has('))
        .map((selector) => selector.split(/,\s*/));

      expect(lists.length, folder).toBeGreaterThan(0);
      lists.flat().forEach((selector) => {
        expect(selector, folder).toContain(':has(:focus-visible)');
      });
    });
  });

  // In Firefox `[type='button']:-moz-focusring` of normalize.css is as strong
  // as a class with :focus-visible, and an app may load it later.
  test('the focus rings of the buttons name the element', () => {
    const rings = (['video', 'video/speed'] as const).flatMap((folder) =>
      listSelectors(folder).filter((selector) =>
        /__(button|big-play|replay|option)(?![\w-]).*:focus-visible/.test(
          selector,
        ),
      ),
    );

    expect(rings).toEqual([
      'button.bh-message-video__button:focus-visible',
      'button.bh-message-video__big-play:focus-visible',
      'button.bh-message-video__replay:focus-visible',
      'button.bh-message-video-speed__option:focus-visible',
    ]);
  });

  test('the proportions of a video by default are those of the player', () => {
    const aspects = [
      ...modules.video.css.matchAll(/var\(--video-aspect, ([\d.]+)\)/g),
    ].map(([, aspect]) => aspect);

    expect(aspects).toHaveLength(3);
    expect(new Set(aspects)).toEqual(new Set([String(VIDEO_DEFAULT_ASPECT)]));
  });

  test('the class of a file type has its tint', () => {
    const { css: cssText, classes } = modules.file;
    Object.entries(messageFileTints).forEach(([type, tint]) => {
      const [{ declarations }] = readRules(
        cssText,
        `.${classes[`tile-${type}`]}`,
      );

      expect(declarations, type).toEqual([
        ['--bothub-message-file-tint', tint.toLowerCase()],
      ]);
    });
  });
});
