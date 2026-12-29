import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { styled } from 'styled-components';
import { Globals } from '@react-spring/web';
import { Button } from '@/ui/components/button';
import { ColorPicker } from '@/ui/components/color-picker';
import { ColorPickerMenu } from '@/ui/components/color-picker/menu';
import {
  Datepicker,
  DatepickerCalendar,
  CalendarProps,
} from '@/ui/components/datepicker';
import { Menu, MenuProps } from '@/ui/components/menu';
import { MenuDropdown } from '@/ui/components/menu-dropdown';
import { MenuDropdownNavLink } from '@/ui/components/menu-dropdown/nav/link';
import {
  RangeSettings,
  RangeSettingsProps,
  RangeSettingsRoot,
  RangeSettingsSlider,
  RangeSettingsTrack,
} from '@/ui/components/range-settings';
import { ScrollableTabs } from '@/ui/components/scrollable-tabs';
import { Slider } from '@/ui/components/slider';
import { Switch } from '@/ui/components/switch';
import { TextField } from '@/ui/components/text-field';
import { Typography } from '@/ui/components/typography';
import {
  CodeGenerationIcon,
  ImageGenerationIcon,
  MenuIcon,
  SettingsIcon,
  TextGenerationIcon,
} from '@/ui/icons';
import { Theme, ThemeProvider, useTheme } from '@/ui/theme';

// Every variant of Datepicker, ColorPicker, Slider, RangeSettings, Menu and
// MenuDropdown, open, with forced interactive states (`data-vr-state`, see
// scripts/visual/shoot.mjs), the overrides apps write with styled() and a
// nested theme: the visual regression check of their migration to SCSS
// modules (see docs/scss-modules.md). Everything that opens is opened after
// mount the same way in every build: the calendars and the color menus are
// rendered directly or open by default, the dropdowns get a click.

// The open animation of MenuDropdown (react-spring) ends at once, so that
// the screenshots of two builds show the same frame. Only the stories of
// this matrix load this module.
Globals.assign({ skipAnimation: true });

// MenuDropdownNav moved from `menu-dropdown/styled` to `menu-dropdown/nav`:
// the matrix picks it from whichever the build has.
const navModules = import.meta.glob<{
  MenuDropdownNav?: React.FC<React.ComponentProps<'nav'>>;
}>(
  [
    '../../components/menu-dropdown/styled.tsx',
    '../../components/menu-dropdown/nav/index.tsx',
  ],
  { eager: true },
);
const MenuDropdownNav = Object.values(navModules)
  .map((module) => module.MenuDropdownNav)
  .find(Boolean)!;

const Page = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
  width: 100%;
  box-sizing: border-box;
`;

const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 12px;
`;

const Cell = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-width: 100%;
`;

const Label = styled.code`
  color: #888;
  font-size: 11px;
`;

const Frame = styled.div`
  width: 360px;
  max-width: 100%;
  border: 1px dashed #555;
`;

/** A wrapper for the forced states of the elements inside. */
const State: React.FC<
  React.PropsWithChildren<{ state: string; target?: string }>
> = ({ state, target = 'button', children }) => (
  <span
    data-vr-state={state}
    data-vr-target={target}
    style={{ display: 'contents' }}
  >
    {children}
  </span>
);

const Labeled: React.FC<
  React.PropsWithChildren<{ label: string; frame?: boolean }>
> = ({ label, frame = false, children }) => (
  <Cell>
    <Label>{label}</Label>
    {frame ? <Frame>{children}</Frame> : children}
  </Cell>
);

const states = ['hover', 'focus-visible', 'active'];

const useCustomTheme = (): Theme => {
  const theme = useTheme();

  return {
    ...theme,
    scheme: 'custom',
    colors: {
      ...theme.colors,
      base: {
        ...theme.colors.base,
        black: '#0a2a1f',
        white: '#e0ffe0',
      },
      accent: {
        ...theme.colors.accent,
        primary: '#0F9D58',
        primaryLight: '#4fd18f',
      },
      grayScale: {
        ...theme.colors.grayScale,
        gray1: '#87CEAC',
        gray2: '#2f5d47',
        gray3: '#16352a',
        gray4: '#e8f5e9',
        gray7: '#1d4a36',
      },
      gradient: {
        ...theme.colors.gradient,
        elite: 'linear-gradient(90deg, #0F9D58 0%, #ffd600 100%)',
      },
    },
  };
};

/** The children in the page theme, then in a nested custom one. */
const Nested: React.FC<{ children: () => React.ReactNode }> = ({
  children,
}) => {
  const customTheme = useCustomTheme();

  return (
    <>
      {children()}
      <ThemeProvider
        scheme="custom"
        customTheme={customTheme}
      >
        {children()}
      </ThemeProvider>
    </>
  );
};

// Slider

const boxColors = [
  '#FF0000',
  '#0000FF',
  '#FFFF00',
  '#FF00FF',
  '#00FFFF',
  '#800000',
  '#008000',
  '#000080',
];

const Boxes: React.FC<{ count?: number }> = ({ count = boxColors.length }) => (
  <>
    {boxColors.slice(0, count).map((color) => (
      <div
        key={color}
        style={{
          width: 90,
          height: 48,
          background: color,
          flexShrink: 0,
        }}
      />
    ))}
  </>
);

/**
 * Scrolls the Slider inside after mount (before it reads its arrows): the
 * scrolling element follows its left arrow in every build.
 */
const Scrolled: React.FC<React.PropsWithChildren<{ to: 'middle' | 'end' }>> = ({
  to,
  children,
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const scroller = ref.current?.querySelector(
      '[data-test="slider-left-arrow"]',
    )?.nextElementSibling;
    if (scroller instanceof HTMLElement) {
      scroller.scrollLeft =
        to === 'end'
          ? scroller.scrollWidth
          : (scroller.scrollWidth - scroller.clientWidth) / 2;
    }
  }, [to]);

  return <div ref={ref}>{children}</div>;
};

const sliderTabs = [
  {
    id: 'text',
    label: 'Text',
    href: '#text',
    icon: <TextGenerationIcon />,
  },
  {
    id: 'image',
    label: 'Images',
    href: '#image',
    icon: <ImageGenerationIcon />,
  },
  {
    id: 'code',
    label: 'Code',
    href: '#code',
    icon: <CodeGenerationIcon />,
  },
  { id: 'plain', label: 'No icon', href: '#plain' },
];

const manySliderTabs = [
  ...sliderTabs,
  ...sliderTabs.map((tab) => ({ ...tab, id: `${tab.id}-2` })),
];

const SliderRows: React.FC = () => (
  <>
    <Row>
      {(['md', 'sm'] as const).map((arrowsSize) => (
        <React.Fragment key={arrowsSize}>
          <Labeled
            label={`${arrowsSize}, at the start`}
            frame
          >
            <Slider arrowsSize={arrowsSize}>
              <Boxes />
            </Slider>
          </Labeled>
          <Labeled
            label={`${arrowsSize}, in the middle`}
            frame
          >
            <Scrolled to="middle">
              <Slider arrowsSize={arrowsSize}>
                <Boxes />
              </Slider>
            </Scrolled>
          </Labeled>
          <Labeled
            label={`${arrowsSize}, at the end`}
            frame
          >
            <Scrolled to="end">
              <Slider arrowsSize={arrowsSize}>
                <Boxes />
              </Slider>
            </Scrolled>
          </Labeled>
        </React.Fragment>
      ))}
      <Labeled
        label="no overflow"
        frame
      >
        <Slider>
          <Boxes count={2} />
        </Slider>
      </Labeled>
    </Row>
    <Row>
      {[0, 8, 10, 13, 16, 20, 37].map((gap) => (
        <Labeled
          key={gap}
          label={`gap ${gap}`}
          frame
        >
          <Scrolled to="middle">
            <Slider gap={gap}>
              <Boxes count={6} />
            </Slider>
          </Scrolled>
        </Labeled>
      ))}
    </Row>
    <Row>
      {states.map((state) => (
        <Labeled
          key={state}
          label={`arrows ${state}`}
          frame
        >
          <State state={state}>
            <Scrolled to="middle">
              <Slider arrowsSize="sm">
                <Boxes />
              </Slider>
            </Scrolled>
          </State>
        </Labeled>
      ))}
    </Row>
    <Row>
      {(['primary', 'secondary'] as const).map((variant) => (
        <Labeled
          key={variant}
          label={`ScrollableTabs ${variant}, in the middle`}
          frame
        >
          <Scrolled to="middle">
            <ScrollableTabs
              tabs={manySliderTabs}
              variant={variant}
              defaultTabId="code"
            />
          </Scrolled>
        </Labeled>
      ))}
    </Row>
  </>
);

export const SliderMatrix: React.FC = () => (
  <Page>
    <Nested>{() => <SliderRows />}</Nested>
  </Page>
);

// RangeSettings

const OverriddenRangeSettings = styled(RangeSettings)`
  margin-top: 8px;

  .rc-slider-rail {
    background: #ff8800;
  }
`;

const percent = (value: number) => `${Math.round(value)}%`;

const rangeVariants: { label: string; props: RangeSettingsProps }[] = [
  { label: 'default (the middle)', props: {} },
  { label: 'value 0', props: { value: 0 } },
  { label: 'value 100', props: { value: 100 } },
  {
    label: 'valueFormatter, step 0.1',
    props: { min: 1, max: 100, step: 0.1, value: 42, valueFormatter: percent },
  },
  { label: 'disabled', props: { value: 35, disabled: true } },
  {
    label: 'disabled, valueFormatter',
    props: { value: 70, disabled: true, valueFormatter: percent },
  },
  {
    label: 'toggle',
    props: { value: 25, valueFormatter: percent, toggle: <Switch checked /> },
  },
  {
    label: 'toggle, disabled',
    props: {
      value: 60,
      disabled: true,
      valueFormatter: percent,
      toggle: <Switch disabled />,
    },
  },
  { label: 'className', props: { value: 50, className: 'custom' } },
];

const RangeSettingsRows: React.FC = () => (
  <>
    <Row>
      {rangeVariants.map(({ label, props }) => (
        <Labeled
          key={label}
          label={label}
          frame
        >
          <RangeSettings {...props} />
        </Labeled>
      ))}
      <Labeled
        label="styled(RangeSettings)"
        frame
      >
        <OverriddenRangeSettings
          value={80}
          valueFormatter={percent}
        />
      </Labeled>
      <Labeled
        label="styled(RangeSettings), toggle"
        frame
      >
        <OverriddenRangeSettings
          value={80}
          toggle={<Switch />}
        />
      </Labeled>
      <Labeled
        label="legacy parts"
        frame
      >
        <RangeSettingsRoot>
          <RangeSettingsTrack>
            <RangeSettingsSlider
              $disabled={false}
              value={30}
            />
          </RangeSettingsTrack>
          <RangeSettingsTrack>
            <RangeSettingsSlider
              $disabled
              disabled
              value={60}
            />
          </RangeSettingsTrack>
        </RangeSettingsRoot>
      </Labeled>
    </Row>
    <Row>
      {states.map((state) => (
        <Labeled
          key={state}
          label={`handle ${state}`}
          frame
        >
          <State
            state={state}
            target=".rc-slider-handle"
          >
            <RangeSettings
              value={45}
              valueFormatter={percent}
            />
          </State>
        </Labeled>
      ))}
    </Row>
  </>
);

export const RangeSettingsMatrix: React.FC = () => (
  <Page>
    <Nested>{() => <RangeSettingsRows />}</Nested>
  </Page>
);

// Menu

const MenuBody = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 180px;
`;

const MenuItems: React.FC<{ count?: number; hover?: boolean }> = ({
  count = 3,
  hover = false,
}) => (
  <MenuBody>
    {Array.from({ length: count }, (_, index) => (
      <Button
        key={index}
        variant="text"
        data-vr-state={hover && index === 1 ? 'hover' : undefined}
      >
        {`Item ${index + 1}${hover && index === 1 ? ' (hover)' : ''}`}
      </Button>
    ))}
    <Typography variant="body-s-medium">Any content of the menu</Typography>
  </MenuBody>
);

// The menus open below their triggers inside these boxes, out of the
// portal (`disablePortal`), so that every one is in its own place. Menu keeps
// its content in the viewport: a story opens only as many menus as fit in
// its first 800px at 1280px (at narrower widths the lower ones move up, the
// same way in every build).
const MenuStage = styled.div`
  width: 240px;
  height: 190px;
  max-width: 100%;
  border: 1px dashed #555;
  box-sizing: border-box;
  padding: 8px;
`;

const MenuStageRight = styled(MenuStage)`
  display: flex;
  justify-content: flex-end;
  align-items: flex-start;
`;

const OverriddenMenu = styled(Menu)`
  outline: 1px dashed #ff8800;
`;

interface MenuVariant {
  label: string;
  props: Partial<MenuProps>;
  right?: boolean;
}

const menuVariants: MenuVariant[] = [
  { label: 'open', props: {} },
  { label: 'position right', props: { position: 'right' }, right: true },
  { label: 'position center', props: { position: 'center' } },
  { label: 'matchTriggerWidth', props: { matchTriggerWidth: true } },
  {
    label: 'custom trigger',
    props: { trigger: <Button variant="secondary">Custom trigger</Button> },
  },
  {
    label: 'buttonProps',
    props: {
      buttonProps: { variant: 'secondary', startIcon: <SettingsIcon /> },
    },
  },
  { label: 'offset 0', props: { offset: 0 } },
  {
    label: 'className, style',
    props: { className: 'custom', style: { outline: '1px dashed #3a6df0' } },
  },
];

const MenuRows: React.FC = () => (
  <>
    <Row>
      {menuVariants.map(({ label, props, right }) => {
        const Stage = right ? MenuStageRight : MenuStage;

        return (
          <Labeled
            key={label}
            label={label}
          >
            <Stage>
              <Menu
                defaultOpen
                disablePortal
                buttonLabel="Menu"
                {...props}
              >
                <MenuItems />
              </Menu>
            </Stage>
          </Labeled>
        );
      })}
      <Labeled label="styled(Menu)">
        <MenuStage>
          <OverriddenMenu
            defaultOpen
            disablePortal
            buttonLabel="Menu"
          >
            <MenuItems />
          </OverriddenMenu>
        </MenuStage>
      </Labeled>
      <Labeled label="an item hovered">
        <MenuStage>
          <Menu
            defaultOpen
            disablePortal
            buttonLabel="Menu"
          >
            <MenuItems hover />
          </Menu>
        </MenuStage>
      </Labeled>
    </Row>
    <Row>
      {states.map((state) => (
        <Labeled
          key={state}
          label={`trigger ${state}`}
        >
          <State state={state}>
            <Menu buttonLabel="Menu">
              <MenuItems />
            </Menu>
          </State>
        </Labeled>
      ))}
    </Row>
  </>
);

export const MenuMatrix: React.FC = () => (
  <Page>
    <MenuRows />
  </Page>
);

/** The same menus in a nested custom theme (not in a portal). */
export const MenuNestedThemeMatrix: React.FC = () => {
  const customTheme = useCustomTheme();

  return (
    <ThemeProvider
      scheme="custom"
      customTheme={customTheme}
    >
      <Page>
        <MenuRows />
      </Page>
    </ThemeProvider>
  );
};

/** Three menus open in the portal, under triggers at the left, center and right. */
export const MenuPortalMatrix: React.FC = () => (
  <Page>
    <Row style={{ justifyContent: 'space-between' }}>
      <Menu
        defaultOpen
        buttonLabel="position left"
      >
        <MenuItems hover />
      </Menu>
      <Menu
        defaultOpen
        position="center"
        buttonLabel="position center"
      >
        <MenuItems count={2} />
      </Menu>
      <Menu
        defaultOpen
        position="right"
        buttonLabel="position right"
      >
        <MenuItems count={4} />
      </Menu>
    </Row>
  </Page>
);

/**
 * Menus taller than their maximum height (400px): their Scrollbar scrolls.
 * Side by side, so that both open downwards.
 */
export const MenuLongMatrix: React.FC = () => (
  <Page>
    <Row>
      <div style={{ width: 260, height: 480 }}>
        <Menu
          defaultOpen
          buttonLabel="Long, in the portal"
        >
          <MenuItems count={40} />
        </Menu>
      </div>
      <MenuStage style={{ height: 480 }}>
        <Menu
          defaultOpen
          disablePortal
          buttonLabel="Long, disablePortal"
        >
          <MenuItems count={40} />
        </Menu>
      </MenuStage>
    </Row>
  </Page>
);

// MenuDropdown

/** Opens the MenuDropdown inside after mount with a click on its toggle. */
const Opened: React.FC<React.PropsWithChildren> = ({ children }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current
      ?.querySelector<HTMLButtonElement>('button[aria-expanded="false"]')
      ?.click();
  }, []);

  return (
    <div
      ref={ref}
      style={{ display: 'contents' }}
    >
      {children}
    </div>
  );
};

// The open block is positioned in the nearest positioned ancestor.
const DropdownStage = styled.div`
  position: relative;
  width: 340px;
  height: 520px;
  max-width: 100%;
  border: 1px dashed #555;
  box-sizing: border-box;
  padding: 8px;
`;

const navItems = ['Users', 'Presets', 'Categories', 'Referral', 'Plans'];

const NavLinks: React.FC<{ hover?: boolean; active?: number }> = ({
  hover = false,
  active,
}) => (
  <MenuDropdownNav>
    {navItems.map((item, index) => (
      <MenuDropdownNavLink
        key={item}
        icon={<MenuIcon size={28} />}
        active={index === active}
        href={`#${item}`}
        data-vr-state={hover && index === 1 ? 'hover' : undefined}
      >
        {item}
      </MenuDropdownNavLink>
    ))}
  </MenuDropdownNav>
);

const OverriddenMenuDropdown = styled(MenuDropdown)`
  outline: 1px dashed #ff8800;
`;

const MenuDropdownRows: React.FC = () => (
  <>
    <Row>
      <Labeled label="nav, an active link">
        <DropdownStage>
          <Opened>
            <MenuDropdown>
              <NavLinks active={0} />
            </MenuDropdown>
          </Opened>
        </DropdownStage>
      </Labeled>
      <Labeled label="nav, a link hovered">
        <DropdownStage>
          <Opened>
            <MenuDropdown>
              <NavLinks hover />
            </MenuDropdown>
          </Opened>
        </DropdownStage>
      </Labeled>
      <Labeled label="buttons, styled(MenuDropdown)">
        <DropdownStage>
          <Opened>
            <OverriddenMenuDropdown className="custom">
              <div
                style={{ display: 'flex', flexDirection: 'column', gap: 24 }}
              >
                {navItems.map((item) => (
                  <Button
                    key={item}
                    variant="text"
                  >
                    {item}
                  </Button>
                ))}
              </div>
            </OverriddenMenuDropdown>
          </Opened>
        </DropdownStage>
      </Labeled>
    </Row>
    <Row>
      <Labeled label="closed">
        <MenuDropdown>
          <NavLinks />
        </MenuDropdown>
      </Labeled>
      <Labeled label="disabled">
        <MenuDropdown disabled>
          <NavLinks />
        </MenuDropdown>
      </Labeled>
      {states.map((state) => (
        <Labeled
          key={state}
          label={`toggle ${state}`}
        >
          <State state={state}>
            <MenuDropdown>
              <NavLinks />
            </MenuDropdown>
          </State>
        </Labeled>
      ))}
    </Row>
  </>
);

export const MenuDropdownMatrix: React.FC = () => (
  <Page>
    <Nested>{() => <MenuDropdownRows />}</Nested>
  </Page>
);

// ColorPicker

const ColorPickerRows: React.FC = () => (
  <>
    <Row>
      <Labeled label="label, preview">
        <ColorPicker
          label="Accent color"
          color="#1c64f2"
        />
      </Labeled>
      <Labeled label="no label">
        <ColorPicker color="#FFFFFF" />
      </Labeled>
      <Labeled label="preview false">
        <ColorPicker
          label="Without preview"
          color="#000000"
          preview={false}
        />
      </Labeled>
      <Labeled label="default color">
        <ColorPicker label="Default" />
      </Labeled>
      <Labeled label="bright">
        <ColorPicker color="#FFFF00" />
      </Labeled>
      {states.map((state) => (
        <Labeled
          key={state}
          label={state}
        >
          <State state={state}>
            <ColorPicker color="#d41cf2" />
          </State>
        </Labeled>
      ))}
    </Row>
  </>
);

export const ColorPickerMatrix: React.FC = () => (
  <Page>
    <Nested>{() => <ColorPickerRows />}</Nested>
  </Page>
);

/** Opens the ColorPicker inside after mount with a click on its button. */
const ClickedOpen: React.FC<React.PropsWithChildren> = ({ children }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.querySelector<HTMLButtonElement>('button')?.click();
  }, []);

  return <div ref={ref}>{children}</div>;
};

/** A ColorPicker opened by a click: the active button and its menu. */
export const ColorPickerOpenMatrix: React.FC = () => (
  <Page>
    <ClickedOpen>
      <ColorPicker
        label="Accent color"
        color="#1c64f2"
      />
    </ClickedOpen>
  </Page>
);

const MenuAnchor = styled.div`
  width: 120px;
  height: 40px;
  border: 1px dashed #555;
`;

const ColorMenu: React.FC<{ color?: string }> = ({ color }) => {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <Labeled label={`menu ${color ?? 'without a color'}`}>
      <MenuAnchor ref={ref} />
      <ColorPickerMenu
        color={color}
        parentRef={ref}
      />
    </Labeled>
  );
};

/** ColorPickerMenu rendered directly next to anchors, for several colors. */
export const ColorPickerMenusMatrix: React.FC = () => (
  <Page>
    <Row style={{ gap: 300, paddingTop: 300 }}>
      <ColorMenu color="#1c64f2" />
      <ColorMenu color="#FFFF00" />
      <ColorMenu />
    </Row>
  </Page>
);

// Datepicker

const calendarVariants: { label: string; props: CalendarProps }[] = [
  {
    label: 'single',
    props: {
      range: false,
      value: new Date(2026, 0, 10),
      onChange: () => {},
      locale: 'en-US',
    },
  },
  {
    label: 'range',
    props: {
      range: true,
      value: [new Date(2026, 0, 10), new Date(2026, 0, 20)],
      onChange: () => {},
      locale: 'en-US',
    },
  },
  {
    label: 'range into the next month',
    props: {
      range: true,
      value: [new Date(2026, 0, 28), new Date(2026, 1, 5)],
      onChange: () => {},
      locale: 'en-US',
    },
  },
  {
    label: 'range start only',
    props: {
      range: true,
      value: [new Date(2026, 0, 10), null],
      onChange: () => {},
      locale: 'en-US',
    },
  },
  {
    label: 'range of one day',
    props: {
      range: true,
      value: [new Date(2026, 2, 12), new Date(2026, 2, 12)],
      onChange: () => {},
      locale: 'en-US',
    },
  },
  {
    label: 'ru-RU, button texts',
    props: {
      range: true,
      value: [new Date(2026, 4, 4), new Date(2026, 4, 15)],
      onChange: () => {},
      locale: 'ru-RU',
      buttonSaveText: 'Сохранить',
      buttonCloseText: 'Закрыть',
    },
  },
];

const DatepickerRows: React.FC = () => (
  <>
    <Row>
      {calendarVariants.map(({ label, props }) => (
        <Labeled
          key={label}
          label={label}
        >
          <DatepickerCalendar {...props} />
        </Labeled>
      ))}
    </Row>
    <Row>
      {states.map((state) => (
        <Labeled
          key={state}
          label={`buttons ${state}`}
        >
          <State state={state}>
            <DatepickerCalendar
              range
              value={[new Date(2026, 0, 28), new Date(2026, 1, 5)]}
              onChange={() => {}}
              locale="en-US"
            />
          </State>
        </Labeled>
      ))}
    </Row>
  </>
);

export const DatepickerMatrix: React.FC = () => (
  <Page>
    <Nested>{() => <DatepickerRows />}</Nested>
  </Page>
);

/** Datepicker open by default: the calendar in a portal under the trigger. */
export const DatepickerOpenMatrix: React.FC = () => (
  <Page>
    <Datepicker
      range
      defaultOpen
      value={[new Date(2026, 0, 10), new Date(2026, 0, 20)]}
      onChange={() => {}}
      locale="en-US"
    >
      {(setRef, setOpen) => (
        <div
          ref={setRef}
          style={{ display: 'inline-block' }}
        >
          <TextField
            readonly
            value="January 10, 2026 - January 20, 2026"
            onClick={() => setOpen((prev) => !prev)}
          />
        </div>
      )}
    </Datepicker>
  </Page>
);
