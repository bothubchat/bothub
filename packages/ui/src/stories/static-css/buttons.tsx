import React, { useEffect, useRef } from 'react';
import { css, styled } from 'styled-components';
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
  ButtonStyled,
  ButtonText,
  ButtonVariant,
} from '@/ui/components/button';
import { AdaptiveButton } from '@/ui/components/adaptive-button';
import {
  Tooltip,
  TooltipAlign,
  TooltipBlock,
  TooltipCode,
  TooltipColumn,
  TooltipImage,
  TooltipLabel,
  TooltipLabelBold,
  TooltipMarkdown,
  TooltipPlacement,
  TooltipStyled,
} from '@/ui/components/tooltip';
import { TooltipArrow } from '@/ui/components/tooltip/arrow';
import { loadTooltipMarkdown } from '@/ui/components/tooltip/markdown-loader';
import { Badge } from '@/ui/components/badge';
import { Typography } from '@/ui/components/typography';
import { Theme, ThemeProvider, themeVar, useTheme } from '@/ui/theme';
import tooltipImage from '@/ui/components/tooltip/stories/assets/image.jpg';

// Every variant and state of Button, AdaptiveButton and Tooltip, the
// overrides the library and the apps write with styled() and a nested
// theme: the visual regression check of their migration to SCSS modules
// (see docs/scss-modules.md). `data-vr-state` forces :hover, :active and
// :focus-visible in the screenshots.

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
  width: 300px;
  border: 1px dashed #555;
`;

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

const LinkTarget = styled.span`
  display: inline-flex;
`;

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

// Overrides written like in the library and the apps.

// Like the Button of the client app: the icons take the color of the text.
const ClientButton = styled(Button).attrs({
  iconFill: 'currentColor',
  disableHoverColor: true,
})`
  color: ${({ theme, variant = 'primary', disabled }) => {
    if (disabled) return theme.colors.grayScale.gray1;

    return variant === 'primary' || variant === 'primary-transparent'
      ? theme.tokens.buttonPrimaryText
      : theme.colors.base.white;
  }};

  ${ButtonText} {
    color: inherit;
  }

  ${({ theme, variant, disabled }) =>
    variant === 'text' &&
    !disabled &&
    css`
      &:hover {
        color: ${theme.colors.accent.primary};
      }
    `}
`;

// Like TariffCardEnterpriseButton.
const EnterpriseButton = styled(Button).attrs({
  component: 'a',
  variant: 'primary-transparent',
})`
  opacity: 1;
  pointer-events: all;
  background: ${({ theme }) => themeVar(theme, 'colors.gradient.enterprise')};
`;

// Like InputMessageVoiceFileDelete and InputMessageFilesTriggerButton.
const HoverFillButton = styled(Button).attrs({
  variant: 'text',
  children: <CloseIcon />,
  disableHoverColor: true,
})`
  &:hover {
    svg path {
      fill: ${({ theme }) => themeVar(theme, 'colors.accent.primary')};
    }
  }
`;

const NoTransformButton = styled(Button)`
  transform: none !important;
`;

// Like InputMessageVoicePauseButton and MessageButton.
const PaddedButton = styled(Button).attrs({
  variant: 'text',
  children: <Plus2Icon />,
})`
  padding: 10px;
  margin-left: 10px;
`;

const OverriddenButton = styled(Button)`
  padding: 4px 30px;
  border-radius: 20px;
  cursor: default;
  background: #335;

  &:hover {
    background: #553;
  }
`;

const ChainedButton = styled(OverriddenButton)`
  box-shadow: none;
`;

export const ButtonOverridesMatrix: React.FC = () => {
  const { mode } = useTheme();

  return (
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
        <NoTransformButton data-vr-state="active">
          No transform
        </NoTransformButton>
        <PaddedButton />
        <OverriddenButton>Overridden</OverriddenButton>
        <OverriddenButton data-vr-state="hover">
          Overridden hover
        </OverriddenButton>
        <ChainedButton variant="secondary">Chained</ChainedButton>
      </Row>
      <Row>
        <Label>legacy parts</Label>
        <ButtonStyled
          $variant="secondary"
          $size="small"
          $corner="brick"
          $icon={false}
          $fullWidth={false}
          $skeleton={false}
          $disabled={false}
          $disableHoverColor={false}
          $mode={mode}
        >
          <ButtonText
            $variant="secondary"
            $size="small"
            $disabled={false}
          >
            ButtonStyled
          </ButtonText>
        </ButtonStyled>
        <ButtonStyled
          $variant="primary-outline"
          $size="md"
          $corner="brick"
          $icon={false}
          $fullWidth={false}
          $skeleton={false}
          $disabled={false}
          $disableHoverColor={false}
          $mode={mode}
          $color={color}
          data-vr-state="hover"
        >
          <ButtonText
            $variant="primary-outline"
            $size="md"
            $disabled={false}
          >
            Outline hover
          </ButtonText>
        </ButtonStyled>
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
};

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
const TooltipPage = styled(Page)`
  padding: 200px 16px 16px 180px;
`;

const TooltipCell = styled.div`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 280px;
  height: 150px;
  border: 1px dashed #333;
`;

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

// Like BottomActionsTooltip and ManualPromptInputContextTooltip.
const OverriddenTooltip = styled(Tooltip)`
  z-index: 11;
  opacity: 0.8;
`;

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
                <TooltipImage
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
                <TooltipCode>code</TooltipCode>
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
                <TooltipImage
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

// The styled parts as apps may render them, without the popup.
const PartsCell = styled.div`
  position: relative;
  width: 280px;
  height: 120px;
  border: 1px dashed #333;
`;

export const TooltipPartsMatrix: React.FC = () => (
  <Page>
    <Row>
      {placements.map((placement) => (
        <PartsCell key={placement}>
          <TooltipStyled
            $placement={placement}
            $align="auto"
            $inverted={placement === 'center-left'}
            ref={React.createRef() as React.RefObject<HTMLDivElement>}
          >
            <TooltipBlock
              $variant={placement === 'top' ? 'secondary' : 'primary'}
              $contentWidth={placement === 'top-right' ? 120 : undefined}
            >
              <TooltipLabel>
                {placement} <TooltipLabelBold>bold</TooltipLabelBold>
              </TooltipLabel>
            </TooltipBlock>
            <TooltipArrow
              placement={placement}
              variant={placement === 'top' ? 'secondary' : 'primary'}
              inverted={placement === 'center-left'}
            />
          </TooltipStyled>
        </PartsCell>
      ))}
      <PartsCell>
        <TooltipBlock $variant="primary">
          <TooltipMarkdown>
            <TooltipLabel component="p">Markdown</TooltipLabel>
            <TooltipCode>code</TooltipCode>
          </TooltipMarkdown>
        </TooltipBlock>
      </PartsCell>
    </Row>
  </Page>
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
      <TooltipBlock $variant="primary">
        <TooltipLabel>Tooltip block</TooltipLabel>
      </TooltipBlock>
      <TooltipBlock $variant="secondary">
        <TooltipLabel>Tooltip block</TooltipLabel>
      </TooltipBlock>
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
