import React from 'react';
import { AIIcon } from '@/ui/icons';
import { Badge, BadgeText, BadgeVariant } from '@/ui/components/badge';
import { Divider } from '@/ui/components/divider';
import { Skeleton, SkeletonVariant } from '@/ui/components/skeleton';
import {
  Typography,
  TypographyAlign,
  TypographyVariant,
} from '@/ui/components/typography';
import { Theme, ThemeProvider, useTheme } from '@/ui/theme';
import { part } from '@/ui/utils/part';
import { Page, CenteredRow as Row, RowLabel as Label } from './page';
import styles from './styles.module.scss';

// Every variant of Typography, Badge, Skeleton and Divider, the overrides
// apps write and a nested theme. The stories of this folder are the
// reference of the visual regression (docs/scss-modules.md): every component
// in every variant and state.

const typographyVariants: TypographyVariant[] = [
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'body-xxxl-regular',
  'banner-h1-bold',
  'banner-h3-black',
  'body-xxl-regular',
  'body-h1-regular',
  'body-xxl-semibold',
  'body-xl-semibold',
  'body-xl-medium',
  'body-xl-regular',
  'body-m-semibold',
  'body-m-medium',
  'body-m-regular',
  'body-s-medium',
  'body-s-semibold',
  'body-l-regular',
  'body-l-medium',
  'body-l-medium-italic',
  'body-s-regular',
  'body-xs-regular',
  'body-xs-medium',
  'body-l-semibold',
  'button-sm',
  'button-md',
  'input-md',
  'input-sm',
];

const badgeVariants: BadgeVariant[] = [
  'info',
  'blue',
  'success',
  'critic',
  'error',
];

const skeletonVariants: (SkeletonVariant | undefined)[] = [
  undefined,
  'rounded',
  'circular',
  'rectangular',
];

const alignments: TypographyAlign[] = ['left', 'center', 'right'];

const Frame = part('div')({ className: styles.frame });

export const TypographyMatrix: React.FC = () => (
  <Page>
    {typographyVariants.map((variant) => (
      <Row key={variant}>
        <Label>{variant}</Label>
        <Typography variant={variant}>Съешь же ещё этих мягких</Typography>
      </Row>
    ))}
    {alignments.map((align) => (
      <Frame key={align}>
        <Typography
          variant="body-m-regular"
          component="p"
          align={align}
          fullWidth
        >
          {align}
        </Typography>
      </Frame>
    ))}
    <Row>
      <Typography
        variant="body-m-medium"
        component="a"
        href="#link"
      >
        component=&quot;a&quot;
      </Typography>
      <Typography
        variant="h3"
        component="h3"
      >
        component=&quot;h3&quot;
      </Typography>
      <Typography
        variant="body-s-regular"
        component="p"
      >
        component=&quot;p&quot;
      </Typography>
      <Typography variant="body-m-regular">
        <Skeleton />
      </Typography>
      <Typography variant="h2">
        <Skeleton />
      </Typography>
    </Row>
  </Page>
);

export const BadgeMatrix: React.FC = () => (
  <Page>
    {badgeVariants.map((variant) => (
      <Row key={variant}>
        <Label>{variant}</Label>
        <Badge variant={variant}>Text</Badge>
        <Badge
          variant={variant}
          icon={<AIIcon />}
        >
          Icon
        </Badge>
        <Badge
          variant={variant}
          icon={<AIIcon />}
          iconSize={12}
          brick
        >
          Brick
        </Badge>
        <Badge
          variant={variant}
          skeleton
        >
          Skeleton
        </Badge>
        <Badge variant={variant}>
          <BadgeText $variant={variant}>BadgeText child</BadgeText>
        </Badge>
        <Badge
          variant={variant}
          icon={<AIIcon />}
        />
      </Row>
    ))}
  </Page>
);

export const SkeletonMatrix: React.FC = () => (
  <Page>
    {skeletonVariants.map((variant) => (
      <Row key={variant ?? 'default'}>
        <Label>{variant ?? 'default'}</Label>
        <Skeleton variant={variant} />
        <Skeleton
          variant={variant}
          width={120}
          height="24"
        />
        <Skeleton
          variant={variant}
          width="6rem"
          height="2rem"
        />
        <Skeleton
          variant={variant}
          colors={['#ff0000', '#00ff00']}
        />
        <Skeleton
          variant={variant}
          opacity={[0.3, 0.6]}
        />
      </Row>
    ))}
    <Frame>
      <Skeleton
        fullWidth
        height={12}
      />
    </Frame>
  </Page>
);

export const DividerMatrix: React.FC = () => (
  <Page>
    <Frame>
      <Divider />
    </Frame>
    <Frame>
      <Divider>
        <Typography variant="body-m-regular">or</Typography>
      </Divider>
    </Frame>
    <Frame>
      <Divider>
        <span>plain span</span>
      </Divider>
    </Frame>
    <Frame>
      <Divider style={{ height: 3 }} />
    </Frame>
  </Page>
);

// Overrides written like in the apps: the class of an app must win over the
// component's own styles at the same specificity.

const OverriddenTypography = part(Typography)({
  className: styles['overridden-typography'],
});

const OverriddenTypographyAttrs = part(Typography)({
  variant: 'body-s-semibold',
  component: 'p',
  className: styles['overridden-typography-attrs'],
});

const ShareAlert = part(Badge)({
  variant: 'error',
  brick: true,
  className: styles['share-alert'],
});

const OverriddenBadge = part(Badge)({ className: styles['overridden-badge'] });

const OverriddenSkeleton = part(Skeleton)({
  className: styles['overridden-skeleton'],
});

const OverriddenDivider = part(Divider)({
  className: styles['overridden-divider'],
});

/** The font of a Typography variant without a Typography: `bh.typography`. */
const MixinBox = part('div')<{
  $variant: 'body-l-semibold' | 'body-xs-medium';
}>(({ $variant }) => ({
  className: `${styles['mixin-box']} ${styles[`mixin-${$variant}`]}`,
}));

export const Overrides: React.FC = () => (
  <Page>
    <Row>
      <OverriddenTypography variant="body-m-regular">
        styled(Typography)
      </OverriddenTypography>
      <Frame>
        <OverriddenTypography
          variant="h4"
          fullWidth
        >
          styled(Typography) h4
        </OverriddenTypography>
      </Frame>
      <OverriddenTypographyAttrs>.attrs() + mixin</OverriddenTypographyAttrs>
      <OverriddenTypography
        as="h2"
        variant="h2"
      >
        as=&quot;h2&quot;
      </OverriddenTypography>
    </Row>
    <Row>
      <MixinBox $variant="body-l-semibold">getTypographyStyles mixin</MixinBox>
      <MixinBox $variant="body-xs-medium">getTypographyStyles mixin</MixinBox>
    </Row>
    <Row>
      <ShareAlert>
        Длинный текст предупреждения, который должен переноситься на новую
        строку внутри бейджа
      </ShareAlert>
      <OverriddenBadge icon={<AIIcon />}>styled(Badge)</OverriddenBadge>
      <OverriddenBadge variant="success">styled(Badge)</OverriddenBadge>
    </Row>
    <Row>
      <OverriddenSkeleton />
      <OverriddenSkeleton variant="circular" />
      <Frame>
        <OverriddenDivider />
      </Frame>
    </Row>
  </Page>
);

const NestedContent: React.FC = () => (
  <Page>
    <Row>
      {badgeVariants.map((variant) => (
        <Badge
          key={variant}
          variant={variant}
          icon={<AIIcon />}
        >
          {variant}
        </Badge>
      ))}
    </Row>
    <Row>
      <Typography variant="h4">Nested theme</Typography>
      <Skeleton />
    </Row>
    <Frame>
      <Divider>
        <Typography variant="body-m-regular">divider</Typography>
      </Divider>
    </Frame>
  </Page>
);

// Like the Excel landing in the Next.js app: a nested provider with its own
// colors over the page theme.
export const NestedTheme: React.FC = () => {
  const theme = useTheme();
  const customTheme: Theme = {
    ...theme,
    scheme: 'custom',
    colors: {
      ...theme.colors,
      base: { ...theme.colors.base, black: '#0a0a0f', white: '#ffffff' },
      accent: {
        ...theme.colors.accent,
        primary: '#0F9D58',
        primaryLight: '#34d399',
        strong: '#0dba64',
        strongDown: '#0F9D58',
      },
      grayScale: {
        ...theme.colors.grayScale,
        gray1: '#87CEAC',
        gray2: '#2f5d47',
        gray3: '#16352a',
        gray4: '#0a0a0f',
      },
      green: '#28c840',
      critic: '#ff5f57',
      custom: {
        ...theme.colors.custom,
        interface: { ...theme.colors.custom.interface, text: '#ffbd2e' },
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
