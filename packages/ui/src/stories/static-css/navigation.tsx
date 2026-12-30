import React from 'react';
import { ActionMessage } from '@/ui/components/action-message';
import { Breadcrumbs, BreadcrumbsItem } from '@/ui/components/breadcrumbs';
import { Link, LinkAlign } from '@/ui/components/link';
import { Logo } from '@/ui/components/logo';
import { LogoHalloween } from '@/ui/components/logo-halloween';
import { LogoNewYear } from '@/ui/components/logo-new-year';
import { Stepper } from '@/ui/components/stepper';
import { Typography } from '@/ui/components/typography';
import { Theme, ThemeProvider, useTheme } from '@/ui/theme';
import { part } from '@/ui/utils/part';
import { Page, CenteredRow as Row, RowLabel as Label } from './page';
import styles from './navigation.module.scss';

// Every variant of Link, Breadcrumbs, Stepper, ActionMessage and the logos,
// the overrides apps write and nested themes.

const alignments: LinkAlign[] = ['left', 'center', 'right'];

const Frame = part('div')({ className: styles.frame });

const WideFrame = part('div')({ className: styles['wide-frame'] });

const OverriddenLink = part(Link)({ className: styles['overridden-link'] });

const RightLink = part(Link)({
  align: 'right',
  fullWidth: true,
  className: styles['right-link'],
});

export const LinkMatrix: React.FC = () => (
  <Page>
    <Row>
      <Label>default</Label>
      {/* Apps render it with onClick and no href */}
      {/* eslint-disable-next-line jsx-a11y/anchor-is-valid */}
      <Link>no href</Link>
      <Link href="#link">href</Link>
      <Link
        href="#link"
        target="_blank"
        id="link-id"
        title="title"
      >
        target, id, title
      </Link>
      <Link
        href="#link"
        style={{ fontSize: 12 }}
      >
        style
      </Link>
      <Link
        href="#link"
        className="custom-class"
      >
        className
      </Link>
    </Row>
    {alignments.map((align) => (
      <Row key={align}>
        <Label>align={align}</Label>
        <Frame>
          <Link
            href="#link"
            align={align}
            fullWidth
          >
            {align} fullWidth
          </Link>
        </Frame>
        <Frame>
          <Link
            href="#link"
            align={align}
          >
            {align}
          </Link>
        </Frame>
      </Row>
    ))}
    <Row>
      <Label>children</Label>
      <Link href="#link">
        <Typography variant="body-s-semibold">Typography child</Typography>
      </Link>
      <Typography
        variant="body-m-regular"
        component="p"
      >
        Нет аккаунта? <Link href="#link">Регистрация</Link>
      </Typography>
    </Row>
    <Row>
      <Label>styled(Link)</Label>
      <OverriddenLink href="#link">override</OverriddenLink>
      <Link
        {...{ as: 'button' }}
        type="button"
        className={styles['overridden-link']}
      >
        forwardedAs=&quot;button&quot;
      </Link>
      <OverriddenLink
        as="span"
        align="center"
      >
        as=&quot;span&quot;
      </OverriddenLink>
      <Frame>
        <RightLink href="#link">.attrs()</RightLink>
      </Frame>
    </Row>
  </Page>
);

const CustomItemLink: React.FC<React.PropsWithChildren<{ href?: string }>> = ({
  href,
  children,
}) => (
  <a
    href={href}
    style={{ textDecoration: 'underline' }}
  >
    {children}
  </a>
);

const OverriddenBreadcrumbs = part(Breadcrumbs)({
  className: styles['overridden-breadcrumbs'],
});

const OverriddenBreadcrumbsItem = part(BreadcrumbsItem)({
  className: styles['overridden-breadcrumbs-item'],
});

const AttrsBreadcrumbsItem = part(BreadcrumbsItem)({
  component: CustomItemLink as React.FC,
});

export const BreadcrumbsMatrix: React.FC = () => (
  <Page>
    <Row>
      <Label>links and text</Label>
      <Breadcrumbs>
        <BreadcrumbsItem
          component="a"
          href="#main"
        >
          Главная
        </BreadcrumbsItem>
        <BreadcrumbsItem
          component="a"
          href="#models"
        >
          Модели
        </BreadcrumbsItem>
        <BreadcrumbsItem>GPT-4o</BreadcrumbsItem>
      </Breadcrumbs>
    </Row>
    <Row>
      <Label>one item</Label>
      <Breadcrumbs>
        <BreadcrumbsItem>Главная</BreadcrumbsItem>
      </Breadcrumbs>
      <Label>className</Label>
      <Breadcrumbs className="custom-class">
        <BreadcrumbsItem
          component="a"
          href="#main"
        >
          Главная
        </BreadcrumbsItem>
        <BreadcrumbsItem variant="h1">variant is fixed</BreadcrumbsItem>
      </Breadcrumbs>
    </Row>
    <Row>
      <Label>component</Label>
      <Breadcrumbs>
        <BreadcrumbsItem
          component={CustomItemLink as React.FC}
          href="#main"
        >
          custom component
        </BreadcrumbsItem>
        <BreadcrumbsItem component="span">span</BreadcrumbsItem>
        <AttrsBreadcrumbsItem href="#essay">.attrs()</AttrsBreadcrumbsItem>
      </Breadcrumbs>
    </Row>
    <Row>
      <Label>wrapping</Label>
      <Frame>
        <Breadcrumbs>
          {['Главная', 'Модели', 'Текстовые', 'OpenAI', 'GPT-4o mini'].map(
            (label) => (
              <BreadcrumbsItem
                key={label}
                component="a"
                href="#item"
              >
                {label}
              </BreadcrumbsItem>
            ),
          )}
          <BreadcrumbsItem>Последний</BreadcrumbsItem>
        </Breadcrumbs>
      </Frame>
    </Row>
    <Row>
      <Label>styled()</Label>
      <OverriddenBreadcrumbs>
        <BreadcrumbsItem
          component="a"
          href="#main"
        >
          Главная
        </BreadcrumbsItem>
        <OverriddenBreadcrumbsItem
          component="a"
          href="#models"
        >
          styled(BreadcrumbsItem)
        </OverriddenBreadcrumbsItem>
        <OverriddenBreadcrumbsItem>text</OverriddenBreadcrumbsItem>
      </OverriddenBreadcrumbs>
    </Row>
  </Page>
);

const OverriddenStepper = part(Stepper)({
  className: styles['overridden-stepper'],
});

export const StepperMatrix: React.FC = () => (
  <Page>
    {[-1, 0, 1, 2, 3].map((activeStep) => (
      <Row key={activeStep}>
        <Label>activeStep={activeStep}</Label>
        <WideFrame>
          <Stepper
            activeStep={activeStep}
            stepLabels={[1, 2, 3]}
          />
        </WideFrame>
      </Row>
    ))}
    <Row>
      <Label>string labels</Label>
      <WideFrame>
        <Stepper
          activeStep={2}
          stepLabels={['A', 'B', 'C', 'D', 'E']}
        />
      </WideFrame>
    </Row>
    <Row>
      <Label>one step</Label>
      <Frame>
        <Stepper
          activeStep={0}
          stepLabels={[1]}
        />
      </Frame>
      <Label>narrow</Label>
      <Frame>
        <Stepper
          activeStep={1}
          stepLabels={[1, 2, 3, 4]}
        />
      </Frame>
    </Row>
    <Row>
      <Label>styled(Stepper)</Label>
      <WideFrame>
        <OverriddenStepper
          activeStep={1}
          stepLabels={[1, 2, 3]}
        />
      </WideFrame>
    </Row>
  </Page>
);

const OverriddenActionMessage = part(ActionMessage)({
  className: styles['overridden-action-message'],
});

export const ActionMessageMatrix: React.FC = () => (
  <Page>
    <WideFrame>
      <ActionMessage>Контекст сброшен</ActionMessage>
    </WideFrame>
    <Frame>
      <ActionMessage>
        Длинный текст действия, который не помещается в одну строку
      </ActionMessage>
    </Frame>
    <WideFrame>
      <ActionMessage
        id="action"
        style={{ padding: 4 }}
      >
        <Typography variant="body-s-medium">Typography child</Typography>
      </ActionMessage>
    </WideFrame>
    <WideFrame>
      <OverriddenActionMessage>styled(ActionMessage)</OverriddenActionMessage>
    </WideFrame>
  </Page>
);

const LogoRow: React.FC<{ label: string }> = ({ label }) => (
  <Row>
    <Label>{label}</Label>
    <Logo />
    <Logo
      size={20}
      aria-label="BotHub"
    />
    <Logo size={40} />
    <LogoNewYear />
    <LogoNewYear size={40} />
    <LogoHalloween />
    <LogoHalloween size={40} />
  </Row>
);

// The logo colors depend on the scheme and the mode of the theme, and for a
// custom theme on how bright it is.
const customColors = (theme: Theme, gray4: string): Theme => ({
  ...theme,
  scheme: 'custom',
  bright: gray4 === '#f4f4f0',
  colors: {
    ...theme.colors,
    accent: {
      ...theme.colors.accent,
      primary: '#0F9D58',
      primaryLight: '#34d399',
    },
    grayScale: { ...theme.colors.grayScale, gray4 },
  },
});

export const LogosMatrix: React.FC = () => {
  const theme = useTheme();

  return (
    <Page>
      <LogoRow label="page theme" />
      <ThemeProvider scheme="orange">
        <LogoRow label="orange" />
      </ThemeProvider>
      <ThemeProvider
        scheme="custom"
        customTheme={customColors(theme, '#0a0a0f')}
      >
        <LogoRow label="custom dark" />
      </ThemeProvider>
      <ThemeProvider
        scheme="custom"
        customTheme={customColors(theme, '#f4f4f0')}
      >
        <LogoRow label="custom bright" />
      </ThemeProvider>
    </Page>
  );
};
