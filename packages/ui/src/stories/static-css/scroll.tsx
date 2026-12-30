import React, { useEffect, useRef } from 'react';
import { Globals } from '@react-spring/web';
import {
  Scrollbar,
  ScrollbarProps,
  ScrollbarRef,
  ScrollbarShadow,
} from '@/ui/components/scrollbar';
import { Tab, Tabs } from '@/ui/components/tab';
import { MenuTabs } from '@/ui/components/menu-tabs';
import { ScrollableTabs } from '@/ui/components/scrollable-tabs';
import { Block } from '@/ui/components/block';
import { Typography } from '@/ui/components/typography';
import { Theme, ThemeProvider, useTheme } from '@/ui/theme';
import {
  CodeGenerationIcon,
  ImageGenerationIcon,
  TextGenerationIcon,
} from '@/ui/icons';
import { part } from '@/ui/utils/part';
import { Page, Row, RowLabel as Label } from './page';
import styles from './scroll.module.scss';

// Every variant of Scrollbar (sizes, variants, shadows and `bh.scrollbar`),
// Tab, Tabs, MenuTabs and ScrollableTabs with their forced interactive
// states, the overrides the apps write and a nested theme.
//
// The shadows of the scrollbars appear without their spring animation, so
// that screenshots of two builds can be compared.
Globals.assign({ skipAnimation: true });

const Cell = part('div')({ className: styles.cell });

const CellLabel = part('code')({ className: styles['cell-label'] });

// A box with a fixed size: the scrollbar inside inherits it.
const Box = part('div')({ className: styles.box });

const WideBox = part('div')({ className: styles['wide-box'] });

const Frame = part('div')({ className: styles.frame });

const Lines: React.FC<{ count?: number; wide?: boolean }> = ({
  count = 10,
  wide = false,
}) => (
  <div style={{ width: wide ? 360 : undefined }}>
    {Array.from({ length: count }, (_, index) => (
      <Typography
        key={index}
        component="p"
        variant="body-m-regular"
      >
        Line {index + 1} of the content
      </Typography>
    ))}
  </div>
);

const Labeled: React.FC<React.PropsWithChildren<{ label: string }>> = ({
  label,
  children,
}) => (
  <Cell>
    <CellLabel>{label}</CellLabel>
    {children}
  </Cell>
);

/**
 * A Scrollbar scrolled to the middle after mount: both shadows of a side
 * show.
 */
const ScrolledScrollbar: React.FC<ScrollbarProps> = (props) => {
  const ref = useRef<ScrollbarRef>(null);

  useEffect(() => {
    const element = ref.current?.element;
    if (element) {
      element.scrollTop = 40;
      element.scrollLeft = 60;
    }
  }, []);

  return (
    <Scrollbar
      ref={ref}
      {...props}
    />
  );
};

const verticalShadows = {
  top: <ScrollbarShadow side="top" />,
  bottom: <ScrollbarShadow side="bottom" />,
};

const horizontalShadows = {
  left: <ScrollbarShadow side="left" />,
  right: <ScrollbarShadow side="right" />,
};

const allShadows = { ...verticalShadows, ...horizontalShadows };

const coloredShadows = {
  color: '#ff8800',
  size: 40,
  ...allShadows,
};

const propShadows = {
  top: (
    <ScrollbarShadow
      side="top"
      color="#0F9D58"
      size={20}
    />
  ),
  bottom: (
    <ScrollbarShadow
      side="bottom"
      color="rgba(28, 100, 242, 0.8)"
    />
  ),
  left: (
    <ScrollbarShadow
      side="left"
      size={30}
    />
  ),
  right: (
    <ScrollbarShadow
      side="right"
      color="#d41cf2"
    />
  ),
};

const sizes: (number | undefined)[] = [undefined, 6, 5, 0, 2, 3, 10, 7.5];

// Overrides written like in the apps.

const OverriddenScrollbar = part(Scrollbar)({
  variant: 'secondary',
  className: styles['overridden-scrollbar'],
});

// Like nextjs-client: the padding of the content.
const ContentSelector = part('div')({ className: styles['content-selector'] });

const WrapperSelector = part('div')({ className: styles['wrapper-selector'] });

/** The scrollbar of the page on an element of an app: `bh.scrollbar`. */
const MixinBox = part('div')({ className: styles['mixin-box'] });

const OverriddenPseudo = part(Scrollbar)({
  className: styles['overridden-pseudo'],
});

const ScrollbarRows: React.FC = () => (
  <>
    {(['primary', 'secondary'] as const).map((variant) => (
      <Row key={variant}>
        <Label>{variant}</Label>
        {sizes.map((size) => (
          <Labeled
            key={String(size)}
            label={`size ${size ?? 'default'}`}
          >
            <Box>
              <Scrollbar
                variant={variant}
                size={size}
              >
                <Lines wide />
              </Scrollbar>
            </Box>
          </Labeled>
        ))}
        <Labeled label="disabled">
          <Box>
            <Scrollbar
              variant={variant}
              disabled
            >
              <Lines wide />
            </Scrollbar>
          </Box>
        </Labeled>
        <Labeled label="overflow visible">
          <Box>
            <Scrollbar
              variant={variant}
              overflow="visible"
            >
              <Lines count={7} />
            </Scrollbar>
          </Box>
        </Labeled>
      </Row>
    ))}
  </>
);

const ShadowRows: React.FC = () => (
  <>
    <Row>
      <Label>shadows</Label>
      <Labeled label="top, bottom">
        <Box>
          <ScrolledScrollbar scrollShadows={verticalShadows}>
            <Lines />
          </ScrolledScrollbar>
        </Box>
      </Labeled>
      <Labeled label="left, right, horizontal">
        <Box>
          <ScrolledScrollbar
            isHorizontalScrollbar
            scrollShadows={horizontalShadows}
          >
            <Lines
              count={3}
              wide
            />
          </ScrolledScrollbar>
        </Box>
      </Labeled>
      <Labeled label="all, secondary">
        <Box>
          <ScrolledScrollbar
            variant="secondary"
            scrollShadows={allShadows}
          >
            <Lines wide />
          </ScrolledScrollbar>
        </Box>
      </Labeled>
      <Labeled label="color, size">
        <Box>
          <ScrolledScrollbar scrollShadows={coloredShadows}>
            <Lines wide />
          </ScrolledScrollbar>
        </Box>
      </Labeled>
      <Labeled label="shadow props">
        <Box>
          <ScrolledScrollbar scrollShadows={propShadows}>
            <Lines wide />
          </ScrolledScrollbar>
        </Box>
      </Labeled>
    </Row>
    <Row>
      <Label>shadows, sizes</Label>
      {[0, 5, 10, 7.5].map((size) => (
        <Labeled
          key={size}
          label={`size ${size}`}
        >
          <Box>
            <ScrolledScrollbar
              size={size}
              scrollShadows={allShadows}
            >
              <Lines wide />
            </ScrolledScrollbar>
          </Box>
        </Labeled>
      ))}
      <Labeled label="disabled">
        <Box>
          <ScrolledScrollbar
            disabled
            scrollShadows={allShadows}
          >
            <Lines wide />
          </ScrolledScrollbar>
        </Box>
      </Labeled>
      <Labeled label="disableShadows">
        <Box>
          <ScrolledScrollbar
            disableShadows
            scrollShadows={allShadows}
          >
            <Lines wide />
          </ScrolledScrollbar>
        </Box>
      </Labeled>
      <Labeled label="overflow visible">
        <Box>
          <ScrolledScrollbar
            overflow="visible"
            scrollShadows={verticalShadows}
          >
            <Lines count={7} />
          </ScrolledScrollbar>
        </Box>
      </Labeled>
      <Labeled label="scrollbarClassName">
        <Box>
          <ScrolledScrollbar
            scrollShadows={verticalShadows}
            className="custom-content"
            scrollbarClassName="custom-wrapper"
          >
            <Lines />
          </ScrolledScrollbar>
        </Box>
      </Labeled>
    </Row>
  </>
);

const PartRows: React.FC = () => (
  <Row>
    <Label>parts, overrides</Label>
    <Labeled label="styled(Scrollbar)">
      <Box>
        <OverriddenScrollbar>
          <Lines wide />
        </OverriddenScrollbar>
      </Box>
    </Labeled>
    <Labeled label="styled(Scrollbar) ::-webkit-scrollbar">
      <Box>
        <OverriddenPseudo>
          <Lines wide />
        </OverriddenPseudo>
      </Box>
    </Labeled>
    <Labeled label="> ScrollbarContent selector">
      <ContentSelector>
        <Scrollbar>
          <Lines wide />
        </Scrollbar>
      </ContentSelector>
    </Labeled>
    <Labeled label="ScrollbarStyled selector">
      <WrapperSelector>
        <Scrollbar scrollShadows={verticalShadows}>
          <Lines />
        </Scrollbar>
      </WrapperSelector>
    </Labeled>
    <Labeled label="ScrollbarStyle">
      <MixinBox>
        <Lines wide />
      </MixinBox>
    </Labeled>
  </Row>
);

const NestedScrollbars: React.FC = () => (
  <Row>
    <Label>theme</Label>
    <Box>
      <ScrolledScrollbar scrollShadows={allShadows}>
        <Lines wide />
      </ScrolledScrollbar>
    </Box>
    <Box>
      <ScrolledScrollbar
        variant="secondary"
        scrollShadows={verticalShadows}
      >
        <Lines />
      </ScrolledScrollbar>
    </Box>
  </Row>
);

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
        gray3: '#16352a',
        gray4: '#2f5d47',
        gray5: '#113322',
        gray6: '#87CEAC',
        gray7: '#1d4a36',
      },
    },
  };
};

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

export const ScrollbarMatrix: React.FC = () => (
  <Page>
    <ScrollbarRows />
    <ShadowRows />
    <PartRows />
    <Nested>{() => <NestedScrollbars />}</Nested>
  </Page>
);

// Tab, Tabs

const states = ['hover', 'focus-visible', 'active'];

/** Forces the pseudo-classes on the buttons inside (shoot.mjs). */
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

const OverriddenTab = part(Tab)({ className: styles['overridden-tab'] });

const tabChildren = (
  <>
    <Tab active>Tab item #1</Tab>
    <Tab>Tab item #2</Tab>
    <Tab>Tab item #3</Tab>
    <Tab>Tab item #4</Tab>
    <Tab>Tab item #5</Tab>
    <Tab>Tab item #6</Tab>
  </>
);

const TabRows: React.FC = () => (
  <>
    {[false, true].map((active) => (
      <Row key={String(active)}>
        <Label>{active ? 'active' : 'inactive'}</Label>
        <Tab active={active}>Text</Tab>
        <Tab active={active}>
          <span style={{ padding: 8 }}>a node</span>
        </Tab>
        <Tab
          active={active}
          className="custom"
        >
          className
        </Tab>
        <OverriddenTab active={active}>styled(Tab)</OverriddenTab>
        {states.map((state) => (
          <State
            key={state}
            state={state}
          >
            <Tab active={active}>{state}</Tab>
          </State>
        ))}
        <State state="hover active">
          <Tab active={active}>hover active</Tab>
        </State>
      </Row>
    ))}
    <Row>
      <Label>Tabs</Label>
      <Frame>
        <Tabs>{tabChildren}</Tabs>
      </Frame>
    </Row>
    <Row>
      <Label>Tabs, narrow</Label>
      <WideBox>
        <Tabs className="custom">{tabChildren}</Tabs>
      </WideBox>
    </Row>
  </>
);

export const TabMatrix: React.FC = () => (
  <Page>
    <Nested>{() => <TabRows />}</Nested>
  </Page>
);

// MenuTabs

const menuTabs = [
  { value: 'one', label: 'First tab' },
  { value: 'two', label: 'Second' },
  { value: 'three', label: 'Third tab' },
];

const manyMenuTabs = Array.from({ length: 8 }, (_, index) => ({
  value: `tab-${index}`,
  label: `Menu tab ${index + 1}`,
}));

const MenuTabRows: React.FC = () => (
  <>
    <Row>
      <Label>MenuTabs</Label>
      <Frame>
        <MenuTabs tabs={menuTabs} />
      </Frame>
    </Row>
    <Row>
      <Label>defaultTab</Label>
      <Frame>
        <MenuTabs
          tabs={menuTabs}
          defaultTab="three"
        />
      </Frame>
    </Row>
    {states.map((state) => (
      <Row key={state}>
        <Label>{state}</Label>
        <Frame>
          <State
            state={state}
            target="[role=tab]"
          >
            <MenuTabs
              tabs={menuTabs}
              defaultTab="two"
            />
          </State>
        </Frame>
      </Row>
    ))}
    <Row>
      <Label>scrolled, shadows</Label>
      <WideBox>
        <MenuTabs
          tabs={manyMenuTabs}
          defaultTab="tab-6"
        />
      </WideBox>
    </Row>
  </>
);

export const MenuTabsMatrix: React.FC = () => (
  <Page>
    <Nested>{() => <MenuTabRows />}</Nested>
  </Page>
);

// ScrollableTabs

const scrollableTabs = [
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

const manyScrollableTabs = [
  ...scrollableTabs,
  ...scrollableTabs.map((tab) => ({ ...tab, id: `${tab.id}-2` })),
  ...scrollableTabs.map((tab) => ({ ...tab, id: `${tab.id}-3` })),
];

const ScrollableTabRows: React.FC = () => (
  <>
    {(['primary', 'secondary'] as const).map((variant) => (
      <React.Fragment key={variant}>
        {(['a', 'button'] as const).map((component) => (
          <Row key={component}>
            <Label>
              {variant}, {component}
            </Label>
            <Frame>
              <ScrollableTabs
                tabs={scrollableTabs}
                variant={variant}
                component={component}
                defaultTabId="image"
                fullWidth
              />
            </Frame>
          </Row>
        ))}
        <Row>
          <Label>{variant}, slider</Label>
          <Frame>
            <ScrollableTabs
              tabs={manyScrollableTabs}
              variant={variant}
              defaultTabId="code"
            />
          </Frame>
        </Row>
        <Row>
          <Label>{variant}, nothing selected</Label>
          <Frame>
            <ScrollableTabs
              tabs={scrollableTabs}
              variant={variant}
              fullWidth
            />
          </Frame>
        </Row>
        {states.map((state) => (
          <Row key={state}>
            <Label>
              {variant}, {state}
            </Label>
            <Frame>
              <State
                state={state}
                target="a, button"
              >
                <ScrollableTabs
                  tabs={scrollableTabs}
                  variant={variant}
                  defaultTabId="text"
                  fullWidth
                />
              </State>
            </Frame>
          </Row>
        ))}
      </React.Fragment>
    ))}
  </>
);

export const ScrollableTabsMatrix: React.FC = () => (
  <Page>
    <Nested>{() => <ScrollableTabRows />}</Nested>
  </Page>
);

// Block: the scrollbar of its body.

const BlockBox = part('div')({ className: styles['block-box'] });

export const BlockScrollMatrix: React.FC = () => (
  <Page>
    <Row>
      <Label>Block</Label>
      <BlockBox>
        <Block>
          <Lines count={20} />
        </Block>
      </BlockBox>
      <BlockBox>
        <Block title="Title">
          <Lines count={20} />
        </Block>
      </BlockBox>
      <BlockBox>
        <Block
          title="fullHeight"
          fullHeight
        >
          <Lines count={2} />
        </Block>
      </BlockBox>
    </Row>
  </Page>
);
