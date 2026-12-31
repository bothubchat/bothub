import React from 'react';
// Every folder of src/icons (package.test.tsx makes the module).
import * as icons from 'package:icons';
import {
  AcademyIcon,
  ActionMessage,
  Background,
  Badge,
  BadgeProgress,
  Breadcrumbs,
  Button,
  Chip,
  Container,
  DescriptionCard,
  Divider,
  EyeIcon,
  FileIcon,
  Footer,
  IconConsumer,
  IconProvider,
  Link,
  Loader,
  Logo,
  Main,
  Section,
  Skeleton,
  StaticMarkdown,
  ThreeDotsLoader,
  Typography,
  UserTariffBadge,
  icon,
} from '@/ui/index';

/** Components of an app: with children and a wrapper of an icon. */
const Card: React.FC<React.PropsWithChildren> = ({ children }) => (
  <li>
    <div>{children}</div>
  </li>
);

const WrappedIcon = icon(({ className, ...props }: { className?: string }) => (
  <EyeIcon
    {...props}
    className={`wrapped ${className}`}
  />
));

const markdown = [
  '# Title',
  'Text with **bold**, *italic*, `code`, a [link](/about) and a note[^1].',
  '',
  '1. One',
  '2. Two',
  '',
  '> Quote <cite>Author</cite>',
  '',
  '| A | B |',
  '| --- | ---: |',
  '| 1 | 2 |',
  '',
  '```ts',
  'const a = 1;',
  '```',
  '',
  '[^1]: The note.',
].join('\n');

/**
 * What a server component can render, by name. Bundled from the built package
 * like the code of an app, once for the server and once for the browser.
 */
export const elements: Record<string, React.ReactElement> = {
  ...Object.fromEntries(
    Object.entries(icons as Record<string, unknown>)
      .filter(
        (entry): entry is [string, React.FC<{ alt: string }>] =>
          typeof entry[1] === 'function',
      )
      // `alt`: AlriIcon is an image.
      .map(([name, Icon]) => [`icon: ${name}`, <Icon alt="An icon" />]),
  ),
  'an icon with a size and a color': (
    <EyeIcon
      size={30}
      fill="#ff0000"
    />
  ),
  'an icon with a tooltip': <EyeIcon enableTooltip />,
  IconProvider: (
    <IconProvider
      size={40}
      fill="#00ff00"
      stroke="#0000ff"
    >
      <EyeIcon />
      {[
        <AcademyIcon
          key="1"
          fill="#ff0000"
        />,
      ]}
      <span>text</span>
      text
    </IconProvider>
  ),
  'IconProvider around a section': (
    <IconProvider
      size={22}
      fill="#00ff00"
      stroke="#0000ff"
    >
      <ul>
        {['a', 'b'].map((id) => (
          <Card key={id}>
            <>
              <EyeIcon />
              <WrappedIcon className={id} />
              {id}
            </>
            <Badge icon={<AcademyIcon />}>
              <EyeIcon />
            </Badge>
          </Card>
        ))}
        <IconProvider size={10}>
          <EyeIcon />
        </IconProvider>
        {null}
        text
      </ul>
    </IconProvider>
  ),
  IconConsumer: (
    <IconConsumer>
      {(value) => <b>{JSON.stringify(value ?? null)}</b>}
    </IconConsumer>
  ),
  Typography: (
    <Typography
      variant="h1"
      component="h1"
      align="center"
      fullWidth
    >
      A title
    </Typography>
  ),
  'Typography, a link': (
    <Typography
      component="a"
      href="/about"
    >
      About
    </Typography>
  ),
  'Section and Container': (
    <Section>
      <Container>content</Container>
    </Section>
  ),
  Main: <Main>content</Main>,
  Background: <Background>content</Background>,
  Divider: <Divider />,
  Link: <Link href="/about">About</Link>,
  Breadcrumbs: (
    <Breadcrumbs>
      <a href="/">Home</a>
      <a href="/about">About</a>
    </Breadcrumbs>
  ),
  Badge: <Badge>New</Badge>,
  'Badge with an icon': (
    <Badge
      variant="success"
      icon={<EyeIcon />}
      brick
    >
      New
    </Badge>
  ),
  'Badge, an error': <Badge variant="error">Error</Badge>,
  'Badge, a skeleton': <Badge skeleton />,
  BadgeProgress: <BadgeProgress value={40}>40 %</BadgeProgress>,
  UserTariffBadge: <UserTariffBadge tariff="PREMIUM" />,
  Chip: <Chip>A chip</Chip>,
  'Chip with an image': (
    <Chip
      start={<EyeIcon />}
      image={
        <img
          src="/a.png"
          alt=""
        />
      }
    >
      A chip
    </Chip>
  ),
  Button: <Button>Send</Button>,
  'Button, a link with icons': (
    <Button
      component="a"
      href="/chat"
      startIcon={<EyeIcon />}
      endIcon={<EyeIcon />}
    >
      Open
    </Button>
  ),
  'Button, a disabled link': (
    <Button
      component="a"
      href="/chat"
      variant="secondary"
      disabled
    >
      Open
    </Button>
  ),
  'Button, an icon': (
    <Button
      variant="text"
      iconFill="#ff0000"
    >
      <EyeIcon />
    </Button>
  ),
  'Button, a skeleton': <Button skeleton />,
  DescriptionCard: (
    <DescriptionCard
      title="A title"
      text="A text"
    />
  ),
  ActionMessage: <ActionMessage>message</ActionMessage>,
  FileIcon: <FileIcon filename="a.pdf" />,
  Footer: <Footer logo={<Logo />}>content</Footer>,
  Logo: <Logo aria-label="BotHub" />,
  Loader: <Loader />,
  ThreeDotsLoader: <ThreeDotsLoader />,
  StaticMarkdown: <StaticMarkdown>{markdown}</StaticMarkdown>,
  Skeleton: (
    <Skeleton
      width={100}
      height={20}
    />
  ),
  'Skeleton, colors': (
    <Skeleton
      variant="circular"
      width={40}
      height={40}
      colors={['#ffffff']}
      opacity={[0.1, 0.2]}
    />
  ),
};
