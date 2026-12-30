import React, { useEffect, useRef } from 'react';
import { AIIcon } from '@/ui/icons';
import { Badge } from '@/ui/components/badge';
import { Chip, ChipVariant } from '@/ui/components/chip';
import { DateBadge, DateBadgeLocaleProp } from '@/ui/components/date-badge';
import { Loader, ThreeDotsLoader } from '@/ui/components/loader';
import { Progress } from '@/ui/components/progress';
import { Typography } from '@/ui/components/typography';
import { Theme, ThemeProvider, useTheme } from '@/ui/theme';
import chipImage from '@/ui/components/chip/stories/assets/image.png';
import { part } from '@/ui/utils/part';
import { Page, CenteredRow as Row, RowLabel as Label } from './page';
import { ChipPicture } from '../slots';
import styles from './feedback.module.scss';

// Every variant of Loader, ThreeDotsLoader, Progress, DateBadge and Chip,
// the overrides apps write and a nested theme.

const Frame = part('div')({ className: styles.frame });

/**
 * Stops the SMIL animations (the spinner of Loader) of its children at the
 * same moment, so that screenshots of two builds can be compared. CSS
 * animations are stopped by the screenshot script.
 */
const PausedSvgAnimations: React.FC<React.PropsWithChildren> = ({
  children,
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const pause = () =>
      ref.current?.querySelectorAll('svg').forEach((svg) => {
        svg.pauseAnimations();
        svg.setCurrentTime(0.3);
      });
    pause();
    // Again once the SVG timelines have surely started and been painted.
    window.addEventListener('load', pause);
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(pause);
    });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('load', pause);
    };
  }, []);

  return <div ref={ref}>{children}</div>;
};

// Overrides written like in the apps.

const OverriddenLoader = part(Loader)({
  className: styles['overridden-loader'],
});

const OverriddenThreeDotsLoader = part(ThreeDotsLoader)({
  className: styles['overridden-three-dots-loader'],
});

export const LoaderMatrix: React.FC = () => (
  <PausedSvgAnimations>
    <Page>
      <Row>
        <Label>Loader</Label>
        <Loader />
        <Loader className="custom" />
        <OverriddenLoader />
        <Loader />
        <Typography variant="body-m-regular">
          text <Loader /> text
        </Typography>
      </Row>
      <Row>
        <Label>ThreeDotsLoader</Label>
        <ThreeDotsLoader />
        <OverriddenThreeDotsLoader />
        <Typography variant="body-m-regular">
          text <ThreeDotsLoader /> text
        </Typography>
      </Row>
    </Page>
  </PausedSvgAnimations>
);

// Like the progress of an uploaded file.
const UploadedFileProgress = part(Progress)({
  fullWidth: true,
  className: styles['uploaded-file-progress'],
});

const OverriddenProgress = part(Progress)({
  className: styles['overridden-progress'],
});

const progressValues: { value?: number; min?: number; max?: number }[] = [
  {},
  { value: 0 },
  { value: 25 },
  { value: 100 },
  { value: 30, min: 20, max: 40 },
];

export const ProgressMatrix: React.FC = () => (
  <Page>
    {[false, true].map((fullWidth) => (
      <React.Fragment key={String(fullWidth)}>
        {progressValues.map((values) => (
          <Row key={JSON.stringify(values)}>
            <Label>
              {fullWidth ? 'fullWidth ' : ''}
              {JSON.stringify(values)}
            </Label>
            <Frame>
              <Progress
                {...values}
                fullWidth={fullWidth}
              />
            </Frame>
          </Row>
        ))}
        <Row>
          <Label>{fullWidth ? 'fullWidth ' : ''}skeleton</Label>
          <Frame>
            <Progress
              skeleton
              fullWidth={fullWidth}
            />
          </Frame>
        </Row>
      </React.Fragment>
    ))}
    <Row>
      <Label>styled()</Label>
      <Frame>
        <UploadedFileProgress value={70} />
      </Frame>
      <Frame>
        <UploadedFileProgress skeleton />
      </Frame>
      <Frame>
        <Progress
          fullWidth
          value={40}
        />
      </Frame>
      <Frame>
        <OverriddenProgress value={60} />
      </Frame>
    </Row>
  </Page>
);

const dateBadgeLocales: DateBadgeLocaleProp[] = [
  'ru',
  'kz',
  'en',
  'es',
  'fr',
  'pt',
];

const DateBadgeCenter = part('div')({ className: styles['date-badge-center'] });

export const DateBadgeMatrix: React.FC = () => (
  <Page>
    {dateBadgeLocales.map((locale) => (
      <Row key={locale}>
        <Label>{locale}</Label>
        <DateBadge
          date="2025-03-03T12:00:00Z"
          locale={locale}
        />
        <DateBadge
          date="2024-12-31T12:00:00Z"
          locale={locale}
        />
      </Row>
    ))}
    <Row>
      <Label>date=null</Label>
      <DateBadge
        date={null}
        locale="en"
      />
    </Row>
    <Row>
      <Label>styled()</Label>
      <DateBadgeCenter>
        <DateBadge
          date="2025-03-03T12:00:00Z"
          locale="ru"
        />
      </DateBadgeCenter>
    </Row>
  </Page>
);

const chipVariants: ChipVariant[] = ['default', 'input'];

const longText = 'A very long chip label that has more than 36 characters';

const noop = () => {};

// Like the chips of a feedback in the client app.
const FeedbackChip = part(Chip)<{ $active: boolean }>(({ $active }) => ({
  role: 'button',
  tabIndex: 0,
  className: `${styles['feedback-chip']} ${$active ? styles['feedback-chip-active'] : styles['chip-inactive']}`,
}));

const CsatChip = part(Chip)<{ $active: boolean }>(({ $active }) => ({
  className: `${styles['csat-chip']} ${$active ? styles['csat-chip-active'] : styles['chip-inactive']}`,
}));

const OverriddenChip = part(Chip)({ className: styles['overridden-chip'] });

export const ChipMatrix: React.FC = () => (
  <Page>
    {chipVariants.map((variant) => (
      <React.Fragment key={variant}>
        <Row>
          <Label>{variant}</Label>
          <Chip variant={variant}>Text</Chip>
          <Chip variant={variant}>{longText}</Chip>
          <Chip
            variant={variant}
            start={<AIIcon />}
          >
            Start
          </Chip>
          <Chip
            variant={variant}
            image={
              <ChipPicture
                src={chipImage}
                alt="Chip image"
              />
            }
          >
            Image
          </Chip>
          <Chip
            variant={variant}
            image={<ChipPicture loading="skeleton" />}
          >
            Image skeleton
          </Chip>
        </Row>
        <Row>
          <Label>{variant}</Label>
          <Chip
            variant={variant}
            start={<Badge brick>Source Image</Badge>}
            image={
              <ChipPicture
                src={chipImage}
                alt="Chip image"
              />
            }
            isImage
            handleImageClick={noop}
          >
            Badge
          </Chip>
          <Chip
            variant={variant}
            onDelete={noop}
            deleteAriaLabel="Delete"
          >
            Delete
          </Chip>
          <Chip variant={variant}>
            <Typography variant="body-s-medium">Node child</Typography>
          </Chip>
          <Chip
            variant={variant}
            onDelete={noop}
          >
            <Typography variant="body-s-medium">Node child</Typography>
          </Chip>
          <Chip variant={variant} />
        </Row>
      </React.Fragment>
    ))}
    <Row>
      <Label>styled()</Label>
      <Chip
        variant="input"
        start={<AIIcon />}
        onDelete={noop}
      >
        file.txt
      </Chip>
      <Chip onDelete={noop}>List item</Chip>
      <FeedbackChip
        variant="input"
        $active
      >
        Active
      </FeedbackChip>
      <FeedbackChip
        variant="input"
        $active={false}
      >
        Inactive
      </FeedbackChip>
      <CsatChip $active>Csat active</CsatChip>
      <CsatChip $active={false}>Csat inactive</CsatChip>
      <OverriddenChip>Overridden</OverriddenChip>
      <Chip
        {...{ as: 'button' }}
        variant="input"
      >
        as=&quot;button&quot;
      </Chip>
      <Chip
        className="custom"
        style={{ opacity: 0.5 }}
        title="title"
      >
        style
      </Chip>
    </Row>
  </Page>
);

const NestedContent: React.FC = () => (
  <PausedSvgAnimations>
    <Page>
      <Row>
        <Loader />
        <Frame>
          <Progress value={60} />
        </Frame>
        <DateBadge
          date="2025-03-03T12:00:00Z"
          locale="en"
        />
      </Row>
      <Row>
        <Chip>Default</Chip>
        <Chip
          variant="input"
          onDelete={noop}
        >
          Input
        </Chip>
      </Row>
    </Page>
  </PausedSvgAnimations>
);

// A nested provider with its own colors over the page theme.
export const NestedTheme: React.FC = () => {
  const theme = useTheme();
  const customTheme: Theme = {
    ...theme,
    scheme: 'custom',
    colors: {
      ...theme.colors,
      accent: {
        ...theme.colors.accent,
        primary: '#0F9D58',
      },
      grayScale: {
        ...theme.colors.grayScale,
        gray2: '#2f5d47',
        gray3: '#16352a',
        gray6: '#87CEAC',
        gray7: '#0a2a1f',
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
