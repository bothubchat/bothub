import React, { useEffect, useRef } from 'react';
import {
  CloseIcon,
  DownloadImgIcon,
  LanguageIcon,
  LightningIcon,
  Plus2Icon,
} from '@/ui/icons';
import {
  Button,
  ButtonSize,
  ButtonText,
  ButtonVariant,
} from '@/ui/components/button';
import { AdaptiveButton } from '@/ui/components/adaptive-button';
import {
  Tooltip,
  TooltipAlign,
  TooltipLabel,
  TooltipLabelBold,
  TooltipPlacement,
} from '@/ui/components/tooltip';
import { loadTooltipMarkdown } from '@/ui/components/tooltip/markdown-loader';
import { Badge } from '@/ui/components/badge';
import { Typography } from '@/ui/components/typography';
import { Theme, ThemeProvider, useTheme } from '@/ui/theme';
import tooltipImage from '@/ui/components/tooltip/stories/assets/image.jpg';
import { part } from '@/ui/utils/part';
import { Page, CenteredRow as Row, RowLabel as Label } from './page';
import { TooltipColumn, TooltipPicture } from '../slots';
import styles from './buttons.module.scss';

// Every variant and state of Button, AdaptiveButton and Tooltip, the
// overrides the apps write and a nested theme. `data-vr-state` forces
// :hover, :active and :focus-visible in the screenshots.

const Frame = part('div')({ className: styles.frame });

const variants: ButtonVariant[] = [
  'primary',
  'primary-transparent',
  'primary-outline',
  'gradient',
  'secondary',
  'success',
  'text',
  'help',
];

const sizes: ButtonSize[] = ['small', 'md'];

const states = ['hover', 'active', 'focus-visible', 'hover active'];

const color = '#E91E63';

export const ButtonVariantsMatrix: React.FC = () => (
  <Page>
    {variants.map((variant) =>
      sizes.map((size) => (
        <Row key={`${variant}-${size}`}>
          <Label>
            {variant} {size}
          </Label>
          <Button
            variant={variant}
            size={size}
          >
            Button
          </Button>
          <Button
            variant={variant}
            size={size}
            startIcon={<LanguageIcon />}
          >
            Start
          </Button>
          <Button
            variant={variant}
            size={size}
            endIcon={<LanguageIcon />}
          >
            End
          </Button>
          <Button
            variant={variant}
            size={size}
          >
            <LightningIcon />
          </Button>
          <Button
            variant={variant}
            size={size}
            corner="rounded"
          >
            <LightningIcon />
          </Button>
          <Button
            variant={variant}
            size={size}
            disabled
          >
            Disabled
          </Button>
          <Button
            variant={variant}
            size={size}
            disabled
          >
            <LightningIcon />
          </Button>
          <Button
            variant={variant}
            size={size}
            skeleton
          >
            Skeleton
          </Button>
          <Button
            variant={variant}
            size={size}
            color={color}
          >
            Color
          </Button>
          <Button
            variant={variant}
            size={size}
            color={color}
            disabled
          >
            Color disabled
          </Button>
          <Button
            variant={variant}
            size={size}
            color={color}
            corner="rounded"
          >
            <LightningIcon />
          </Button>
          <Button
            variant={variant}
            size={size}
          >
            <Typography variant="body-s-medium">Node child</Typography>
          </Button>
        </Row>
      )),
    )}
  </Page>
);

export const ButtonStatesMatrix: React.FC = () => (
  <Page>
    {variants.map((variant) =>
      states.map((state) => (
        <Row key={`${variant}-${state}`}>
          <Label>
            {variant} :{state}
          </Label>
          <Button
            variant={variant}
            data-vr-state={state}
          >
            Button
          </Button>
          <Button
            variant={variant}
            startIcon={<LanguageIcon />}
            data-vr-state={state}
          >
            Start
          </Button>
          <Button
            variant={variant}
            data-vr-state={state}
          >
            <LightningIcon />
          </Button>
          <Button
            variant={variant}
            color={color}
            data-vr-state={state}
          >
            Color
          </Button>
          <Button
            variant={variant}
            disabled
            data-vr-state={state}
          >
            Disabled
          </Button>
          <Button
            variant={variant}
            disabled
            startIcon={<LanguageIcon />}
            data-vr-state={state}
          >
            <LightningIcon />
          </Button>
          <Button
            variant={variant}
            skeleton
            data-vr-state={state}
          >
            Skeleton
          </Button>
          <Button
            variant={variant}
            disableHoverColor
            startIcon={<LanguageIcon />}
            data-vr-state={state}
          >
            No hover color
          </Button>
          <Button
            variant={variant}
            disableHoverColor
            data-vr-state={state}
          >
            <LightningIcon />
          </Button>
          <Button
            variant={variant}
            iconFill="#FFB300"
            data-vr-state={state}
          >
            <LightningIcon />
          </Button>
        </Row>
      )),
    )}
  </Page>
);

const LinkTarget = part('span')({ className: styles['link-target'] });

export const ButtonPropsMatrix: React.FC = () => (
  <Page>
    <Row>
      <Label>fullWidth</Label>
      {(['primary', 'secondary', 'text'] as ButtonVariant[]).map((variant) => (
        <Frame key={variant}>
          <Button
            variant={variant}
            fullWidth
          >
            Full width
          </Button>
        </Frame>
      ))}
    </Row>
    <Row>
      <Label>component</Label>
      <Button
        component="a"
        href="#link"
      >
        Anchor
      </Button>
      <Button
        component="a"
        href="#link"
        variant="text"
        disabled
      >
        Anchor disabled
      </Button>
      <Button
        component="span"
        variant="secondary"
      >
        Span
      </Button>
      <Button
        component="label"
        htmlFor="input"
        variant="primary-outline"
      >
        Label
      </Button>
      <LinkTarget id="input" />
    </Row>
    <Row>
      <Label>iconSize, iconFill</Label>
      <Button iconSize={28}>
        <LightningIcon />
      </Button>
      <Button
        variant="secondary"
        size="md"
        iconSize={12}
        startIcon={<LanguageIcon />}
      >
        Small icon
      </Button>
      <Button iconFill="#FFB300">
        <LightningIcon />
      </Button>
      <Button
        variant="text"
        iconFill="#FFB300"
      >
        <LightningIcon />
      </Button>
      <Button
        variant="text"
        iconFill="#FFB300"
        startIcon={<LanguageIcon />}
      >
        Text fill
      </Button>
      <Button
        variant="primary-outline"
        iconFill="#FFB300"
        startIcon={<LanguageIcon />}
        data-vr-state="hover"
      >
        Outline fill
      </Button>
    </Row>
    <Row>
      <Label>className, style</Label>
      <Button
        className="custom"
        style={{ marginLeft: 8, opacity: 0.6 }}
      >
        Style
      </Button>
      <Button
        color="#00897B"
        style={{ borderRadius: 2 }}
      >
        Color + style
      </Button>
      <Button
        variant="gradient"
        color="rgba(255, 0, 0, 0.3)"
        data-vr-state="hover"
      >
        Gradient color
      </Button>
      <Button
        variant="success"
        color="#00897B"
        disabled
      >
        Success color
      </Button>
      <Button
        variant="success"
        color="#00897B"
        data-vr-state="hover"
      >
        Success color hover
      </Button>
      <Button
        color="#00897B"
        skeleton
      >
        Color skeleton
      </Button>
      <Button
        variant="primary-transparent"
        color="#00897B"
        disabled
      >
        Transparent color
      </Button>
      <Button
        variant="secondary"
        corner="rounded"
      >
        Rounded text
      </Button>
      <Button
        variant="help"
        disabled
        data-vr-state="hover"
      />
      <Button
        variant="help"
        skeleton
      />
    </Row>
  </Page>
);

// Overrides written like in the apps.

// Like the Button of the client app: the icons take the color of the text.
const clientButtonColors: Partial<Record<ButtonVariant, string>> = {
  primary: styles['client-button-primary'],
  'primary-transparent': styles['client-button-primary'],
  text: styles['client-button-text'],
};

const ClientButton = part(Button)(({ variant = 'primary', disabled }) => ({
  iconFill: 'currentColor',
  disableHoverColor: true,
  className: [
    styles['client-button'],
    disabled ? styles['client-button-disabled'] : clientButtonColors[variant],
  ].join(' '),
}));

const EnterpriseButton = part(Button)({
  component: 'a',
  variant: 'primary-transparent',
  className: styles['enterprise-button'],
});

const HoverFillButton = part(Button)({
  variant: 'text',
  children: <CloseIcon />,
  disableHoverColor: true,
  className: styles['hover-fill-button'],
});

const NoTransformButton = part(Button)({
  className: styles['no-transform-button'],
});

const PaddedButton = part(Button)({
  variant: 'text',
  children: <Plus2Icon />,
  className: styles['padded-button'],
});

const OverriddenButton = part(Button)({
  className: styles['overridden-button'],
});

const ChainedButton = part(OverriddenButton)({
  className: styles['chained-button'],
});

export const ButtonOverridesMatrix: React.FC = () => (
  <Page>
    {(['primary', 'secondary', 'text'] as ButtonVariant[]).map((variant) => (
      <Row key={variant}>
        <Label>client Button {variant}</Label>
        <ClientButton
          variant={variant}
          startIcon={<LanguageIcon />}
        >
          Client
        </ClientButton>
        <ClientButton
          variant={variant}
          startIcon={<LanguageIcon />}
          data-vr-state="hover"
        >
          Client hover
        </ClientButton>
        <ClientButton
          variant={variant}
          disabled
        >
          Client disabled
        </ClientButton>
      </Row>
    ))}
    <Row>
      <Label>styled()</Label>
      <EnterpriseButton href="#enterprise">Enterprise</EnterpriseButton>
      <EnterpriseButton
        href="#enterprise"
        data-vr-state="hover"
      >
        Enterprise hover
      </EnterpriseButton>
      <HoverFillButton />
      <HoverFillButton data-vr-state="hover" />
      <NoTransformButton data-vr-state="active">No transform</NoTransformButton>
      <PaddedButton />
      <OverriddenButton>Overridden</OverriddenButton>
      <OverriddenButton data-vr-state="hover">
        Overridden hover
      </OverriddenButton>
      <ChainedButton variant="secondary">Chained</ChainedButton>
    </Row>
    <Row>
      <Label>legacy parts</Label>
      {/* Like B2bLeadButton in nextjs-client */}
      <Button variant="primary-transparent">
        <ButtonText
          $variant="primary-transparent"
          $size="small"
          $disabled={false}
        >
          <b>B2B</b> lead
        </ButtonText>
      </Button>
      <Button
        variant="text"
        data-vr-state="hover"
      >
        <ButtonText
          $variant="text"
          $size="md"
          $disabled
        >
          Text child
        </ButtonText>
      </Button>
    </Row>
  </Page>
);

/**
 * Shows the tooltips of the buttons inside it, once the fonts and the
 * markdown chunk are loaded (so that both builds show the same label): a
 * `mouseover` from outside the window, which React turns into the
 * `mouseenter` a Tooltip listens to.
 */
const OpenTooltips: React.FC<React.PropsWithChildren> = ({ children }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    Promise.all([document.fonts.ready, loadTooltipMarkdown()]).then(() => {
      frame = requestAnimationFrame(() => {
        ref.current
          ?.querySelectorAll('[data-open-tooltip]')
          .forEach((element) =>
            element.dispatchEvent(
              new MouseEvent('mouseover', { bubbles: true }),
            ),
          );
      });
    });

    return () => cancelAnimationFrame(frame);
  }, []);

  return <div ref={ref}>{children}</div>;
};

// Room for the tooltips above and left of the first cells.
const TooltipPage = part('div')({ className: styles['tooltip-page'] });

const TooltipCell = part('div')({ className: styles['tooltip-cell'] });

const placements: TooltipPlacement[] = [
  'top-left',
  'top',
  'top-right',
  'center-left',
  'center-right',
];

const aligns: TooltipAlign[] = ['auto', 'left', 'center', 'right'];

const longLabel =
  "Параметр настроек 'Стиль' со значением 'raw' использует альтернативную модель, которая может подойти опытным пользователям, желающим получить больший контроль над своими изображениями. Изображения, созданные с параметром 'Стиль raw', имеют меньше автоматического улучшения, что может обеспечить более точное соответствие.";

const OverriddenTooltip = part(Tooltip)({
  className: styles['overridden-tooltip'],
});

export const TooltipPlacementsMatrix: React.FC = () => (
  <OpenTooltips>
    <TooltipPage>
      {placements.map((placement) => (
        <Row key={placement}>
          {aligns.map((align) =>
            [false, true].map((inverted) => (
              <TooltipCell key={`${align}-${inverted}`}>
                <Tooltip
                  label={`${placement} ${align}${inverted ? ' inverted' : ''}`}
                  placement={placement}
                  align={align}
                  inverted={inverted}
                  variant={inverted ? 'secondary' : 'primary'}
                >
                  <Button
                    variant="secondary"
                    data-open-tooltip
                  >
                    Hover
                  </Button>
                </Tooltip>
              </TooltipCell>
            )),
          )}
        </Row>
      ))}
    </TooltipPage>
  </OpenTooltips>
);

export const TooltipContentMatrix: React.FC = () => (
  <OpenTooltips>
    <TooltipPage>
      <Row>
        <TooltipCell>
          <Tooltip
            label={longLabel}
            contentWidth={200}
          >
            <Button data-open-tooltip>contentWidth</Button>
          </Tooltip>
        </TooltipCell>
        <TooltipCell>
          <Tooltip
            label={`${longLabel} ${longLabel}`}
            placementX={10}
            placementY={-20}
          >
            <Button data-open-tooltip>Long, placement</Button>
          </Tooltip>
        </TooltipCell>
        <TooltipCell>
          <Tooltip
            label={'**Markdown** text with `code`\n\nand a paragraph'}
            markdown
            variant="secondary"
          >
            <Button data-open-tooltip>Markdown</Button>
          </Tooltip>
        </TooltipCell>
        <TooltipCell>
          <Tooltip
            label={
              <TooltipColumn>
                <TooltipPicture
                  src={tooltipImage}
                  width={50}
                  height={50}
                  alt="Tooltip image"
                />
                <TooltipLabel>100</TooltipLabel>
              </TooltipColumn>
            }
          >
            <Button data-open-tooltip>
              <LightningIcon />
            </Button>
          </Tooltip>
        </TooltipCell>
        <TooltipCell>
          <Tooltip
            label={
              <TooltipLabel>
                <TooltipLabelBold>Причина:</TooltipLabelBold> API не отвечает.{' '}
                <Typography
                  component="code"
                  variant="body-s-medium"
                  className="bh-tooltip__code"
                >
                  code
                </Typography>
              </TooltipLabel>
            }
            placement="top-left"
            placementX={5}
          >
            <Badge
              variant="error"
              data-open-tooltip
            >
              Ошибка генерации
            </Badge>
          </Tooltip>
        </TooltipCell>
        <TooltipCell>
          <OverriddenTooltip
            label="styled(Tooltip)"
            className="custom"
          >
            <Button
              variant="text"
              data-open-tooltip
            >
              Overridden
            </Button>
          </OverriddenTooltip>
        </TooltipCell>
        <TooltipCell>
          <Tooltip
            label={
              <TooltipColumn>
                <TooltipPicture
                  loading="skeleton"
                  width={50}
                  height={50}
                />
                <TooltipLabel>Skeleton</TooltipLabel>
              </TooltipColumn>
            }
            placement="center-right"
          >
            <Button
              variant="primary-outline"
              data-open-tooltip
            >
              Image skeleton
            </Button>
          </Tooltip>
        </TooltipCell>
      </Row>
    </TooltipPage>
  </OpenTooltips>
);

export const AdaptiveButtonMatrix: React.FC = () => (
  <OpenTooltips>
    <TooltipPage>
      {variants.map((variant) => (
        <Row key={variant}>
          <Label>{variant}</Label>
          {sizes.map((size) => (
            <React.Fragment key={size}>
              <AdaptiveButton
                variant={variant}
                size={size}
                startIcon={<DownloadImgIcon />}
              >
                Скачать
              </AdaptiveButton>
              <AdaptiveButton
                variant={variant}
                size={size}
                startIcon={<DownloadImgIcon />}
                data-open-tooltip
                tooltip={{ placement: 'top-right' }}
              >
                Открыта
              </AdaptiveButton>
            </React.Fragment>
          ))}
          <AdaptiveButton
            variant={variant}
            disabled
            startIcon={<DownloadImgIcon />}
            className="custom"
          >
            Disabled
          </AdaptiveButton>
        </Row>
      ))}
    </TooltipPage>
  </OpenTooltips>
);

const NestedContent: React.FC = () => (
  <Page>
    <Row>
      {variants.map((variant) => (
        <Button
          key={variant}
          variant={variant}
          startIcon={<LanguageIcon />}
        >
          {variant}
        </Button>
      ))}
    </Row>
    <Row>
      {variants.map((variant) => (
        <Button
          key={variant}
          variant={variant}
          startIcon={<LanguageIcon />}
          data-vr-state="hover"
        >
          {variant}
        </Button>
      ))}
    </Row>
    <Row>
      <Button
        variant="text"
        data-vr-state="hover"
      >
        <LightningIcon />
      </Button>
      <Button disabled>Disabled</Button>
    </Row>
  </Page>
);

// A nested provider with its own colors over the page theme, and the other
// mode: the colors and the mode rules follow the nearest provider.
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
        strong: '#0B7A44',
        strongDown: '#085C33',
      },
      grayScale: {
        ...theme.colors.grayScale,
        gray2: '#2f5d47',
        gray3: '#16352a',
        gray4: '#0d2a20',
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
      <ThemeProvider mode={theme.mode === 'dark' ? 'light' : 'dark'}>
        <NestedContent />
      </ThemeProvider>
    </>
  );
};
