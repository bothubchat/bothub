import React, { useEffect, useRef } from 'react';
import { styled } from 'styled-components';
import { AIIcon, InfoBigIcon } from '@/ui/icons';
import { Badge } from '@/ui/components/badge';
import {
  Chip,
  ChipDeleteButton,
  ChipImage,
  ChipIncludes,
  ChipStyled,
  ChipText,
  ChipVariant,
} from '@/ui/components/chip';
import { DateBadge, DateBadgeLocaleProp } from '@/ui/components/date-badge';
import { Loader, ThreeDotsLoader } from '@/ui/components/loader';
import { Progress } from '@/ui/components/progress';
import { Typography } from '@/ui/components/typography';
import { Theme, ThemeProvider, useTheme } from '@/ui/theme';
import chipImage from '@/ui/components/chip/stories/assets/image.png';

// Every variant of Loader, ThreeDotsLoader, Progress, DateBadge and Chip,
// the overrides the library and the apps write with styled() and a nested
// theme: the visual regression check of their migration to SCSS modules
// (see docs/scss-modules.md).

const Page = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
  width: 100%;
`;

const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
`;

const Label = styled.code`
  color: #888;
  font-size: 11px;
  min-width: 160px;
`;

const Frame = styled.div`
  width: 400px;
  border: 1px dashed #555;
`;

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

// Overrides written like in the library and the apps.

const OverriddenLoader = styled(Loader)`
  width: 48px;
  height: 48px;
  cursor: default;
`;

// Like NotificationIcon with the `loading` variant.
const LoaderIcon = styled(InfoBigIcon)``;

const OverriddenThreeDotsLoader = styled(ThreeDotsLoader)`
  width: 40px;
  height: 12px;
`;

export const LoaderMatrix: React.FC = () => (
  <PausedSvgAnimations>
    <Page>
      <Row>
        <Label>Loader</Label>
        <Loader />
        <Loader className="custom" />
        <OverriddenLoader />
        <LoaderIcon as={Loader} />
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

// Like UploadedFileProgressBar and ReferralCardPriceProgress.
const UploadedFileProgress = styled(Progress).attrs({
  fullWidth: true,
})`
  & > div {
    height: 6px;
    border-radius: 4px;
    background-color: #444466;

    & > div {
      border-radius: 4px;
      background: #22cc88;
    }
  }
`;

const ReferralProgress = styled(Progress).attrs({
  fullWidth: true,
})``;

const OverriddenProgress = styled(Progress)`
  max-width: 120px;
`;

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
        <ReferralProgress value={40} />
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

// Like MessagesDateBadge in the client app.
const WrappedDateBadge = styled(DateBadge)``;

const DateBadgeCenter = styled.div`
  display: flex;
  justify-content: center;
  width: 400px;
  border: 1px dashed #555;
`;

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
        <WrappedDateBadge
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

// Like InputMessageFile, SelectFieldValueListItem, CsatChip and
// MessageFeedbackReasonChip.
const InputChip = styled(Chip).attrs({ variant: 'input' })``;

const ListItemChip = styled(Chip)``;

const FeedbackChip = styled(Chip).attrs({
  role: 'button',
  tabIndex: 0,
})<{ $active: boolean }>`
  cursor: pointer;
  user-select: none;
  ${({ $active }) =>
    $active ? 'border-color: #ff8800; color: #ff8800;' : 'opacity: 0.75;'}
`;

const CsatChip = styled(Chip)<{ $active: boolean }>`
  cursor: pointer;
  ${({ $active }) =>
    $active
      ? 'box-shadow: inset 0 0 0 1px #ff8800; & * { color: #ff8800; }'
      : 'opacity: 0.75;'}
`;

const OverriddenChip = styled(Chip)`
  height: 32px;
  padding: 0 20px;
  border-radius: 16px;
  background: #335;
`;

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
              <ChipImage
                src={chipImage}
                alt="Chip image"
              />
            }
          >
            Image
          </Chip>
          <Chip
            variant={variant}
            image={<ChipImage loading="skeleton" />}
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
              <ChipImage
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
      <Label>legacy parts</Label>
      <ChipStyled $variant="default">
        <ChipText>ChipStyled</ChipText>
      </ChipStyled>
      <ChipStyled $variant="input">
        <ChipIncludes $variant="input">
          <ChipImage src={chipImage} />
          <ChipText>ChipIncludes</ChipText>
        </ChipIncludes>
        <ChipDeleteButton />
      </ChipStyled>
    </Row>
    <Row>
      <Label>styled()</Label>
      <InputChip
        start={<AIIcon />}
        onDelete={noop}
      >
        file.txt
      </InputChip>
      <ListItemChip onDelete={noop}>List item</ListItemChip>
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
      <ListItemChip
        forwardedAs="button"
        variant="input"
      >
        as=&quot;button&quot;
      </ListItemChip>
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

// A nested provider with its own colors over the page theme. ThreeDotsLoader
// is not here: its keyframes had one global name in the styled version, so
// the colors of the last theme rendered won for every loader on the page.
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
