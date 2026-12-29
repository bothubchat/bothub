import path from 'path';
import postcss from 'postcss';
import { describe, test, expect, afterEach } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import {
  css,
  ServerStyleSheet,
  styled,
  ThemeProvider as StyledThemeProvider,
} from 'styled-components';
import { customRender } from '@/ui/tests';
import { standardDark } from '@/ui/theme';
import {
  RangeSettings,
  RangeSettingsRoot,
  RangeSettingsSlider,
  RangeSettingsTrack,
} from './index';
import classes from './styles.module.scss';

const compileModule = async () => {
  const { compileScss } = await import('../../../build/scss');
  const { css: cssText } = await compileScss(
    path.join(__dirname, 'styles.module.scss'),
    path.resolve(__dirname, '../..'),
  );
  return cssText;
};

describe('RangeSettings', () => {
  afterEach(() => {
    cleanup();
  });

  test('renders the documented toggle next to the slider', () => {
    customRender(<RangeSettings toggle={<span>Toggle</span>} />);

    expect(screen.getByText('Toggle')).not.toBeNull();
    expect(screen.getByRole('slider')).not.toBeNull();
  });

  test('keeps the className on the slider without a toggle', () => {
    const { container } = customRender(<RangeSettings className="custom" />);

    expect(container.querySelector('.custom.rc-slider')).not.toBeNull();
  });

  test('the classes are those of the SCSS module', () => {
    expect(Object.entries(classes)).toEqual(
      Object.keys(classes).map((name) => [
        name,
        name === 'root' ? 'bh-range-settings' : `bh-range-settings__${name}`,
      ]),
    );
  });

  test('renders the rc-slider with its class, the value in the handle', () => {
    const { container } = customRender(
      <RangeSettings
        value={30}
        valueFormatter={(value) => `${value}%`}
      />,
    );
    const slider = container.firstElementChild!;

    expect(slider.getAttribute('class')).toBe(
      'rc-slider bh-range-settings__slider rc-slider-horizontal',
    );
    expect(screen.getByRole('slider').getAttribute('aria-valuetext')).toBe(
      '30%',
    );
  });

  test('disabled is a class of the slider', () => {
    const { container } = customRender(
      <RangeSettings
        disabled
        className="custom"
      />,
    );
    const slider = container.firstElementChild!;

    expect(slider).toHaveClass(
      'rc-slider',
      'rc-slider-disabled',
      'bh-range-settings__slider',
      'bh-range-settings__disabled',
      'custom',
    );
  });

  test('with a toggle the className goes to the root, around the track', () => {
    const { container } = customRender(
      <RangeSettings
        className="custom"
        toggle={<span>Toggle</span>}
      />,
    );
    const root = container.firstElementChild!;
    const [track, toggle] = Array.from(root.children);

    expect(root.getAttribute('class')).toBe('bh-range-settings custom');
    expect(track.getAttribute('class')).toBe('bh-range-settings__track');
    expect(track.firstElementChild!.getAttribute('class')).toBe(
      'rc-slider bh-range-settings__slider rc-slider-horizontal',
    );
    expect(toggle.textContent).toBe('Toggle');
  });

  test('a styled() wrapper adds its class where className goes', () => {
    const Wrapped = styled(RangeSettings)`
      margin: 1px;
    `;
    const { container } = customRender(
      <>
        <Wrapped />
        <Wrapped toggle={<span>Toggle</span>} />
      </>,
    );
    const [slider, root] = Array.from(container.children);

    expect(slider).toHaveClass('bh-range-settings__slider');
    expect(slider.classList.length).toBeGreaterThan(2);
    expect(root).toHaveClass('bh-range-settings');
    expect(root.classList.length).toBeGreaterThan(1);
  });

  test('reports changes and keeps its own value when uncontrolled', () => {
    const changes: number[] = [];
    customRender(
      <RangeSettings
        defaultValue={5}
        min={0}
        max={10}
        onChange={(value) => changes.push(value)}
      />,
    );
    const handle = screen.getByRole('slider');

    fireEvent.keyDown(handle, { key: 'ArrowRight', keyCode: 39 });

    expect(changes).toEqual([6]);
    expect(handle.getAttribute('aria-valuenow')).toBe('6');
  });

  test('legacy parts render the RangeSettings classes', () => {
    const { container } = customRender(
      <RangeSettingsRoot>
        <RangeSettingsTrack>
          <RangeSettingsSlider
            $disabled
            disabled
            value={10}
          />
        </RangeSettingsTrack>
      </RangeSettingsRoot>,
    );
    const root = container.firstElementChild!;
    const track = root.firstElementChild!;

    expect(root).toHaveClass('bh-range-settings');
    expect(track).toHaveClass('bh-range-settings__track');
    expect(track.firstElementChild).toHaveClass(
      'rc-slider',
      'bh-range-settings__slider',
      'bh-range-settings__disabled',
    );
  });

  test('the styled parts select the parts of every RangeSettings', () => {
    const rules = css`
      ${RangeSettingsRoot} {
        color: red;
      }
      ${RangeSettingsTrack} {
        color: red;
      }
    `.join('');

    expect(rules).toContain('.bh-range-settings {');
    expect(rules).toContain('.bh-range-settings__track {');
    // RangeSettingsSlider is typed as a plain component: as a selector,
    // through the class a styled component turns into
    expect(String(RangeSettingsSlider)).toBe('.bh-range-settings__slider');
  });

  test('the disabled rules restyle the track and the handle at the same specificity, later', async () => {
    const selectors: string[] = [];
    postcss.parse(await compileModule()).walkRules((rule) => {
      selectors.push(rule.selector);
    });

    expect(selectors).toEqual([
      '.bh-range-settings',
      '.bh-range-settings__track',
      '.bh-range-settings__slider',
      '.bh-range-settings__slider, .bh-range-settings__slider *',
      '.bh-range-settings__slider .rc-slider-rail',
      '.bh-range-settings__slider .rc-slider-track',
      '.bh-range-settings__slider .rc-slider-handle',
      '.bh-range-settings__slider .rc-slider-handle::before',
      '.bh-range-settings__disabled .rc-slider-track',
      '.bh-range-settings__disabled .rc-slider-handle',
    ]);
  });

  test('renders no styled-components CSS of its own', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(
          // Without the root ThemeProvider, whose global style is
          // styled-components CSS of its own.
          <StyledThemeProvider theme={standardDark}>
            <RangeSettings value={40} />
            <RangeSettings
              disabled
              toggle={<span>Toggle</span>}
            />
          </StyledThemeProvider>,
        ),
      );

      expect(html).toContain('bh-range-settings__slider');
      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});
