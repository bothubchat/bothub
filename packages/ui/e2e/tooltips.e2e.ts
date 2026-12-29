import type { Page } from 'playwright-core';
import { describe, expect } from 'vitest';
import {
  checkpoint,
  getBox,
  getCenter,
  getStyle,
  getText,
  isInViewport,
  leave,
  settle,
  test,
} from './harness';

const getTarget = (page: Page) =>
  page.locator('#storybook-root button').first();

const showTooltip = async (page: Page, target = getTarget(page)) => {
  await target.hover();
  const tooltip = page.getByRole('tooltip');
  await tooltip.waitFor();
  await settle(page);
  return tooltip;
};

const hideTooltip = async (page: Page) => {
  await leave(page);
  await page.getByRole('tooltip').waitFor({ state: 'detached' });
};

// The space between a tooltip and its target.
const maxGap = 12;

describe('Tooltip stories', () => {
  const stories: [story: string, text: string][] = [
    ['basic', 'Tooltip text'],
    ['icon-button', 'Tooltip text'],
    ['image', '100'],
    ['markdown', 'Markdown text'],
    [
      'markdown-paragraphs',
      'Температура влияет на случайность ответа. Низкие значения (0.2) дают точные ответы, высокие (1.5) — творческие.',
    ],
    ['code', 'Соответствует текстовому параметру --style в промпте'],
  ];
  stories.forEach(([story, text]) => {
    test(`${story}: over its target on hover`, async ({ openStory }) => {
      const page = await openStory(`ui-components-tooltip--${story}`);
      const target = getTarget(page);
      expect(await page.getByRole('tooltip').count()).toBe(0);

      const tooltip = await showTooltip(page);
      await checkpoint(`${story}-target`, target);
      await checkpoint(story, tooltip);
      expect(await getText(tooltip)).toContain(text);
      expect(await getStyle(tooltip, 'opacity')).toBe('1');
      expect(await target.getAttribute('aria-describedby')).toBe(
        await tooltip.getAttribute('id'),
      );

      const [targetBox, tooltipBox] = await Promise.all([
        getBox(target),
        getBox(tooltip),
      ]);
      expect(getCenter(tooltipBox).x).toBeCloseTo(getCenter(targetBox).x, 0);
      const gap = targetBox.y - (tooltipBox.y + tooltipBox.height);
      expect(gap).toBeGreaterThanOrEqual(0);
      expect(gap).toBeLessThan(maxGap);
      // The label is in the box of the tooltip, not cut.
      expect(
        await tooltip
          .locator('span')
          .first()
          .evaluate((node) => node.scrollWidth <= node.clientWidth),
      ).toBe(true);

      await hideTooltip(page);
      expect(await target.getAttribute('aria-describedby')).toBeNull();
    });
  });

  test('inverted: under its target', async ({ openStory }) => {
    const page = await openStory('ui-components-tooltip--inverted');
    const tooltip = await showTooltip(page);
    await checkpoint('inverted', tooltip);
    expect(await getText(tooltip)).toBe("I'm inverted");

    const [targetBox, tooltipBox] = await Promise.all([
      getBox(getTarget(page)),
      getBox(tooltip),
    ]);
    const gap = tooltipBox.y - (targetBox.y + targetBox.height);
    expect(gap).toBeGreaterThanOrEqual(0);
    expect(gap).toBeLessThan(maxGap);
    expect(await isInViewport(tooltip)).toBe(true);
    await hideTooltip(page);
  });

  test('bold: a badge as the target, aligned to its left', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-tooltip--bold');
    const text = page.getByText('Ошибка генерации');
    const badge = text.locator('..');
    const tooltip = await showTooltip(page, text);
    await checkpoint('bold', tooltip);
    expect(await getText(tooltip)).toBe('Причина: API не отвечает.');
    const label = tooltip.getByText('Причина:', { exact: true });
    expect(Number(await getStyle(label, 'font-weight'))).toBeGreaterThan(500);

    const [badgeBox, tooltipBox] = await Promise.all([
      getBox(badge),
      getBox(tooltip),
    ]);
    // `placementX={5}`, scaled.
    const offset = tooltipBox.x - badgeBox.x;
    expect(offset).toBeGreaterThan(0);
    expect(offset).toBeLessThanOrEqual(5);
    expect(tooltipBox.y + tooltipBox.height).toBeLessThanOrEqual(badgeBox.y);
    await hideTooltip(page);
  });

  test('hidden by scrolling the page', async ({ openStory }) => {
    const page = await openStory('ui-components-tooltip--basic', {
      height: 500,
    });
    const tooltip = await showTooltip(page);
    await page.mouse.wheel(0, 100);
    await tooltip.waitFor({ state: 'detached' });
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  });
});

describe('Tooltip placement', () => {
  type Side = 'left' | 'center' | 'right';
  const placements: [placement: string, side: Side][] = [
    ['top-left', 'left'],
    ['top', 'center'],
    ['top-right', 'right'],
  ];
  placements.forEach(([placement, side]) =>
    [false, true].forEach((inverted) => {
      const name = inverted ? `${placement}-inverted` : placement;
      test(name, async ({ openStory }) => {
        const page = await openStory('ui-components-tooltip--basic', {
          args: `placement:${placement};inverted:!${inverted}`,
        });
        const target = getTarget(page);
        const tooltip = await showTooltip(page);
        await checkpoint(`placement-${name}`, tooltip);

        const [targetBox, tooltipBox] = await Promise.all([
          getBox(target),
          getBox(tooltip),
        ]);
        const getSide = (box: typeof targetBox) =>
          ({
            left: box.x,
            center: getCenter(box).x,
            right: box.x + box.width,
          })[side];
        expect(getSide(tooltipBox)).toBeCloseTo(getSide(targetBox), 0);
        if (inverted) {
          expect(tooltipBox.y).toBeGreaterThanOrEqual(
            targetBox.y + targetBox.height,
          );
        } else {
          expect(tooltipBox.y + tooltipBox.height).toBeLessThanOrEqual(
            targetBox.y,
          );
        }
        expect(await isInViewport(tooltip)).toBe(true);
        await hideTooltip(page);
      });
    }),
  );

  ['center-left', 'center-right'].forEach((placement) => {
    test(placement, async ({ openStory }) => {
      const page = await openStory('ui-components-tooltip--basic', {
        args: `placement:${placement}`,
      });
      const target = getTarget(page);
      const tooltip = await showTooltip(page);
      await checkpoint(`placement-${placement}`, tooltip);

      const [targetBox, tooltipBox] = await Promise.all([
        getBox(target),
        getBox(tooltip),
      ]);
      if (placement === 'center-left') {
        expect(tooltipBox.x).toBeLessThan(targetBox.x);
      } else {
        expect(tooltipBox.x + tooltipBox.width).toBeGreaterThan(
          targetBox.x + targetBox.width,
        );
      }
      expect(
        Math.abs(getCenter(tooltipBox).y - getCenter(targetBox).y),
      ).toBeLessThan(6);
      await hideTooltip(page);
    });
  });

  test('secondary variant: another background', async ({ openStory }) => {
    const getBackground = async (args?: string) => {
      const page = await openStory('ui-components-tooltip--basic', { args });
      const tooltip = await showTooltip(page);
      await checkpoint(args ? 'secondary' : 'primary', tooltip);
      return getStyle(tooltip.locator('span').first(), 'background-color');
    };
    expect(await getBackground('variant:secondary')).not.toBe(
      await getBackground(),
    );
  });
});
