import React from 'react';
import { styled } from 'styled-components';
import { Background, BackgroundVariant } from '@/ui/components/background';
import {
  Block,
  BlockBody,
  BlockBodyContent,
  BlockBodyScrollbarWrapper,
  BlockHead,
  BlockStyled,
  BlockTitle,
  BlockToolbar,
  BlockToolbarButtons,
  BlockVariant,
} from '@/ui/components/block';
import { Button } from '@/ui/components/button';
import { Container } from '@/ui/components/container';
import { Form, FormButtons, FormText } from '@/ui/components/form';
import { Main } from '@/ui/components/main';
import { Section } from '@/ui/components/section';
import { Typography } from '@/ui/components/typography';
import { Theme, ThemeProvider, useTheme } from '@/ui/theme';

// Every variant of the layout primitives (Container, Section, Block, Main,
// Background, Form), the overrides apps write with styled() and a nested
// theme: the visual regression check of their migration to SCSS modules
// compares screenshots of these stories before and after it (see
// docs/scss-modules.md). Shot at 1280/900/375 px: the desktop, tablet and
// mobile rules of Block and Section.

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

const Label = styled.code`
  display: block;
  color: #888;
  font-size: 11px;
  margin-bottom: 4px;
`;

const Outline = styled.div`
  border: 1px dashed #555;
`;

const Swatch = styled.div`
  height: 24px;
  background: rgba(127, 127, 255, 0.4);
`;

const BlockFrame = styled.div`
  width: 320px;
  height: 260px;
`;

const BackgroundFrame = styled.div`
  position: relative;
  overflow: hidden;
  width: 320px;
  height: 200px;
  border: 1px dashed #555;
`;

const Labeled: React.FC<React.PropsWithChildren<{ label: string }>> = ({
  label,
  children,
}) => (
  <div>
    <Label>{label}</Label>
    {children}
  </div>
);

const Lines: React.FC<{ count?: number }> = ({ count = 8 }) => (
  <>
    {[...Array(count)].map((_, index) => (
      <Typography
        key={index}
        component="p"
        variant="body-m-regular"
      >
        Line {index + 1}
      </Typography>
    ))}
  </>
);

// Container

const OverriddenContainer = styled(Container)`
  max-width: 600px;
  padding: 0px 8px;
`;

export const ContainerMatrix: React.FC = () => (
  <Page>
    <Labeled label="default">
      <Outline>
        <Container>
          <Swatch />
        </Container>
      </Outline>
    </Labeled>
    <Labeled label="disabled">
      <Outline>
        <Container disabled>
          <Swatch />
        </Container>
      </Outline>
    </Labeled>
    <Labeled label="style + className">
      <Outline>
        <Container
          className="custom"
          style={{ maxWidth: 500 }}
        >
          <Swatch />
        </Container>
      </Outline>
    </Labeled>
    <Labeled label="styled(Container)">
      <Outline>
        <OverriddenContainer>
          <Swatch />
        </OverriddenContainer>
      </Outline>
    </Labeled>
    <Labeled label="styled(Container), disabled">
      <Outline>
        <OverriddenContainer disabled>
          <Swatch />
        </OverriddenContainer>
      </Outline>
    </Labeled>
    <Labeled label='forwardedAs="section"'>
      <Outline>
        <OverriddenContainer forwardedAs="section">
          <Swatch />
        </OverriddenContainer>
      </Outline>
    </Labeled>
  </Page>
);

// Section: every combination of its four props.

const sectionCombinations = [false, true].flatMap((fullHeight) =>
  [false, true].flatMap((bgLines) =>
    [false, true].flatMap((withBg) =>
      [false, true].map((disableContainer) => ({
        fullHeight,
        bgLines,
        withBg,
        disableContainer,
      })),
    ),
  ),
);

const OverriddenSection = styled(Section)`
  padding: 24px 0px;
  background: #1d2a3a;
`;

export const SectionMatrix: React.FC = () => (
  <Page>
    {sectionCombinations.map(
      ({ fullHeight, bgLines, withBg, disableContainer }) => {
        const label = [
          fullHeight && 'fullHeight',
          bgLines && 'bgLines',
          withBg && 'bg',
          disableContainer && 'disableContainer',
        ]
          .filter(Boolean)
          .join(' + ');

        return (
          <Labeled
            key={label || 'default'}
            label={label || 'default'}
          >
            <Section
              fullHeight={fullHeight}
              bgLines={bgLines}
              bg={withBg ? <Background variant="blue-purple" /> : null}
              disableContainer={disableContainer}
            >
              <Outline>
                <Typography variant="h3">Section</Typography>
                <Lines count={2} />
              </Outline>
            </Section>
          </Labeled>
        );
      },
    )}
    <Labeled label="styled(Section), bg + bgLines">
      <OverriddenSection
        bgLines
        bg={<Background variant="grid" />}
      >
        <Typography variant="h3">styled(Section)</Typography>
      </OverriddenSection>
    </Labeled>
    <Labeled label='styled(Section) forwardedAs="div", style'>
      <OverriddenSection
        forwardedAs="div"
        style={{ minHeight: 120 }}
      >
        <Typography variant="h3">forwardedAs</Typography>
      </OverriddenSection>
    </Labeled>
  </Page>
);

// Block: both variants, without a head, with a title, with a title and a
// toolbar, fullHeight and a background.

const blockVariants: BlockVariant[] = ['rounded', 'rectangular'];

const heads = ['none', 'title', 'toolbar'] as const;

const toolbar = (
  <BlockToolbar>
    <BlockToolbarButtons>
      <Button>Button</Button>
      <Button variant="secondary">Second</Button>
    </BlockToolbarButtons>
  </BlockToolbar>
);

// Like the organization widget of the client app.
const OverriddenBlock = styled(Block)`
  background: #2a1d3a;

  > div:first-child {
    @media (max-width: ${({ theme }) => theme.dashboard.mobile.maxWidth}) {
      flex-direction: column;
      gap: 12px;
    }
  }
`;

export const BlockMatrix: React.FC = () => (
  <Page>
    {blockVariants.map((variant) => (
      <Row key={variant}>
        {heads.flatMap((head) =>
          [false, true].map((fullHeight) => (
            <Labeled
              key={`${head}-${fullHeight}`}
              label={`${variant} ${head}${fullHeight ? ' fullHeight' : ''}`}
            >
              <BlockFrame>
                <Block
                  variant={variant}
                  title={head === 'none' ? undefined : 'Title'}
                  toolbar={head === 'toolbar' ? toolbar : undefined}
                  fullHeight={fullHeight}
                >
                  <Outline>
                    <Lines count={fullHeight ? 2 : 12} />
                  </Outline>
                </Block>
              </BlockFrame>
            </Labeled>
          )),
        )}
      </Row>
    ))}
    <Row>
      <Labeled label="background">
        <BlockFrame>
          <Block
            title="Background"
            background={<Background variant="grid" />}
          >
            <Lines count={3} />
          </Block>
        </BlockFrame>
      </Labeled>
      <Labeled label="toolbar without a title (not rendered)">
        <BlockFrame>
          <Block toolbar={toolbar}>
            <Lines count={3} />
          </Block>
        </BlockFrame>
      </Labeled>
      <Labeled label="styled(Block)">
        <BlockFrame>
          <OverriddenBlock
            title="styled(Block)"
            toolbar={toolbar}
          >
            <Lines count={12} />
          </OverriddenBlock>
        </BlockFrame>
      </Labeled>
      <Labeled label="legacy parts">
        <BlockFrame>
          <BlockStyled $variant="rounded">
            <BlockHead $toolbar>
              <BlockTitle>BlockStyled</BlockTitle>
              {toolbar}
            </BlockHead>
            <BlockBody $head>
              <BlockBodyScrollbarWrapper>
                <BlockBodyContent
                  $head
                  $fullHeight={false}
                >
                  <Lines count={12} />
                </BlockBodyContent>
              </BlockBodyScrollbarWrapper>
            </BlockBody>
          </BlockStyled>
        </BlockFrame>
      </Labeled>
      <Labeled label="legacy parts, rectangular">
        <BlockFrame>
          <BlockStyled $variant="rectangular">
            <BlockHead $toolbar={false}>
              <BlockTitle>BlockStyled</BlockTitle>
            </BlockHead>
            <BlockBody $head={false}>
              <BlockBodyScrollbarWrapper>
                <BlockBodyContent
                  $head={false}
                  $fullHeight
                >
                  <Outline>
                    <Lines count={2} />
                  </Outline>
                </BlockBodyContent>
              </BlockBodyScrollbarWrapper>
            </BlockBody>
          </BlockStyled>
        </BlockFrame>
      </Labeled>
    </Row>
  </Page>
);

// Background

const backgroundVariants: BackgroundVariant[] = [
  'grid',
  'blue-purple',
  'blue-purple-bottom-left',
];

const OverriddenBackground = styled(Background)`
  opacity: 0.8;
  background-size: 40px;
`;

export const BackgroundMatrix: React.FC = () => (
  <Page>
    {backgroundVariants.map((variant) => (
      <Row key={variant}>
        {[false, true].map((disableRepeat) => (
          <Labeled
            key={String(disableRepeat)}
            label={`${variant}${disableRepeat ? ' disableRepeat' : ''}`}
          >
            <BackgroundFrame>
              <Background
                variant={variant}
                disableRepeat={disableRepeat}
              />
            </BackgroundFrame>
          </Labeled>
        ))}
        <Labeled label={`styled(Background) ${variant}`}>
          <BackgroundFrame>
            <OverriddenBackground variant={variant} />
          </BackgroundFrame>
        </Labeled>
      </Row>
    ))}
    <Row>
      <Labeled label="style + children">
        <BackgroundFrame>
          <Background style={{ top: 40 }}>
            <Typography variant="h3">Child</Typography>
          </Background>
        </BackgroundFrame>
      </Labeled>
    </Row>
  </Page>
);

// Main

const OverriddenMain = styled(Main)`
  overflow: hidden;
  opacity: 0.6;
`;

export const MainMatrix: React.FC = () => (
  <Page>
    <Labeled label="default">
      <Outline>
        <Main>
          <Swatch />
        </Main>
      </Outline>
    </Labeled>
    <Labeled label="styled(Main)">
      <Outline>
        <OverriddenMain id="main">
          <Swatch />
        </OverriddenMain>
      </Outline>
    </Labeled>
    <Labeled label='as="div", style'>
      <Outline>
        <Main
          as="div"
          style={{ width: '50%' }}
        >
          <Swatch />
        </Main>
      </Outline>
    </Labeled>
  </Page>
);

// Form

const OverriddenForm = styled(Form)`
  gap: 4px;
  padding: 12px;
`;

const formContent = (
  <>
    <FormText>Вы действительно хотите объединить ваши аккаунты?</FormText>
    <FormButtons>
      <Button fullWidth>Да</Button>
      <Button
        variant="secondary"
        fullWidth
      >
        Нет
      </Button>
    </FormButtons>
  </>
);

export const FormMatrix: React.FC = () => (
  <Page>
    <Row>
      <Labeled label="Form, FormText, FormButtons">
        <Outline style={{ width: 360 }}>
          <Form>{formContent}</Form>
        </Outline>
      </Labeled>
      <Labeled label="styled(Form)">
        <Outline style={{ width: 360 }}>
          <OverriddenForm>{formContent}</OverriddenForm>
        </Outline>
      </Labeled>
      <Labeled label="FormText with other props">
        <Outline style={{ width: 360 }}>
          <Form>
            <FormText
              className="custom"
              style={{ textDecoration: 'underline' }}
            >
              style
            </FormText>
            <FormText>
              <span>A child element</span>
            </FormText>
            <FormButtons style={{ gap: 4 }}>
              <Button>One</Button>
              <Button>Two</Button>
              <Button>Three</Button>
            </FormButtons>
          </Form>
        </Outline>
      </Labeled>
    </Row>
  </Page>
);

// The colors in a nested theme (CSS variables of a `display: contents`
// wrapper).

const NestedContent: React.FC = () => (
  <Page>
    <Section bgLines>
      <Typography variant="h3">Section</Typography>
    </Section>
    <Row>
      <BlockFrame>
        <Block
          title="Title"
          toolbar={toolbar}
        >
          <Lines count={6} />
        </Block>
      </BlockFrame>
      <Outline style={{ width: 360 }}>
        <Form>{formContent}</Form>
      </Outline>
    </Row>
  </Page>
);

export const NestedTheme: React.FC = () => {
  const theme = useTheme();
  const customTheme: Theme = {
    ...theme,
    scheme: 'custom',
    colors: {
      ...theme.colors,
      base: { ...theme.colors.base, black: '#0a1f14', white: '#ffffff' },
      grayScale: {
        ...theme.colors.grayScale,
        gray1: '#87CEAC',
        gray2: '#2f5d47',
        gray3: '#3ad17a',
        gray4: '#16352a',
      },
    },
    default: {
      ...theme.default,
      colors: {
        ...theme.default.colors,
        grayScale: {
          ...theme.default.colors.grayScale,
          gray1: '#ffbd2e',
        },
      },
    },
  };

  return (
    <>
      <NestedContent />
      <ThemeProvider
        scheme="custom"
        customTheme={customTheme}
      >
        <NestedContent />
      </ThemeProvider>
    </>
  );
};
