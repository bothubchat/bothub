import React, { useLayoutEffect, useRef } from 'react';
import { Globals } from '@react-spring/web';
import { createGlobalStyle, css, styled } from 'styled-components';
import {
  AddDeveloperKeyButton,
  DeveloperKey,
  DeveloperKeyList,
  DeveloperKeys,
  DeveloperKeysButtons,
  DeveloperKeysHeader,
  DeveloperKeysIcon,
  DeveloperKeysStyled,
  DeveloperKeysTitle,
} from '@/ui/components/developer-key';
import {
  DescriptionCard,
  DescriptionCardBackground,
  DescriptionCardBackgroundWrapper,
  DescriptionCardBorderWrapper,
  DescriptionCardButton,
  DescriptionCardButtonsWrapper,
  DescriptionCardContent,
  DescriptionCardGrid,
  DescriptionCardLiContent,
  DescriptionCardLiStled,
  DescriptionCardStyled,
  DescriptionCardTertiaryText,
  DescriptionCardTertiaryTitle,
  DescriptionCardText,
  DescriptionCardTitle,
  DescriptionCardUlStyled,
  DescriptionCardVariant,
  TDescriptionCard,
} from '@/ui/components/description';
import {
  Notification,
  NotificationText,
  Notifications,
  NotificationVariant,
} from '@/ui/components/notification';
import {
  Table,
  TableBody,
  TableCell,
  TableCellSkeleton,
  TableCellStyled,
  TableCellText,
  TableContent,
  TableHead,
  TableRow,
  TableStyled,
} from '@/ui/components/table';
import {
  UploadedFile,
  UploadedFileProps,
  UploadedFileStatus,
  UploadedFileStatusChip,
  UploadedFileStatusChipText,
} from '@/ui/components/uploaded-file';
import {
  ImageFullScreen,
  ImageFullScreenAuthor,
  ImageFullScreenAuthorAvatar,
  ImageFullScreenAuthorName,
  ImageFullScreenAuthorTag,
  ImageFullScreenCarouselButtons,
  ImageFullScreenCarouselNextButton,
  ImageFullScreenCarouselPrevButton,
  ImageFullScreenData,
  ImageFullScreenPreview,
  ImageFullScreenPreviewImage,
  ImageFullScreenPreviewImages,
  ImageFullScreenPreviewImageWrapper,
  ImageFullScreenProps,
  ImageFullScreenToolbar,
  ImageFullScreenTopBlock,
  ImageFullScreenTopBlockContent,
} from '@/ui/components/image-fullscreen';
import { PromptCard, Prompts } from '@/ui/components/prompt';
import { AdaptiveButton } from '@/ui/components/adaptive-button';
import { Button } from '@/ui/components/button';
import { Tooltip } from '@/ui/components/tooltip';
import { Typography } from '@/ui/components/typography';
import {
  CheckCircleIcon,
  CheckSmallIcon,
  DownloadImgIcon,
  EmailCircleIcon,
  InfoIcon,
  LinksIcon,
  MjWhiteIcon,
  TgCircleIcon,
} from '@/ui/icons';
import { Theme, ThemeProvider, useTheme } from '@/ui/theme';
import image1 from '@/ui/components/image-fullscreen/stories/assets/image-1.png';
import image2 from '@/ui/components/image-fullscreen/stories/assets/image-2.png';
import image3 from '@/ui/components/image-fullscreen/stories/assets/image-3.png';
import image4 from '@/ui/components/image-fullscreen/stories/assets/image-4.png';
import image from '@/ui/components/image-fullscreen/stories/assets/image.png';

// Every variant of DeveloperKey(s), DescriptionCard(Grid), Notification(s),
// Table, UploadedFile, ImageFullScreen and PromptCard / Prompts, their
// exported styled parts, the overrides the apps write with styled(), forced
// interactive states (`data-vr-state`, see scripts/visual/shoot.mjs) and a
// nested theme: the visual regression check of their migration to SCSS
// modules (see docs/scss-modules.md). Only the public API is used and the
// state targets are plain DOM selectors, so the same stories run on the
// styled-components build.

// The transitions of react-spring (the notifications of a list) end at
// once, so that the screenshots of two builds show the same frame. Only the
// stories of this matrix load this module.
Globals.assign({ skipAnimation: true });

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
  width: 100%;
  max-width: 460px;
`;

const WideCell = styled(Cell)`
  max-width: 100%;
`;

const Label = styled.code`
  color: #888;
  font-size: 11px;
`;

const Frame = styled.div`
  display: flex;
  width: 100%;
  border: 1px dashed #555;
  box-sizing: border-box;
`;

const states = ['hover', 'focus-visible', 'active'] as const;

/** Forces `state` on the descendants of its children that match `target`. */
const ForceState: React.FC<
  React.PropsWithChildren<{ state: string; target: string }>
> = ({ state, target, children }) => (
  <div
    data-vr-state={state}
    data-vr-target={target}
    style={{ display: 'contents' }}
  >
    {children}
  </div>
);

/**
 * Calls `callback` with the elements of the document that match `selector`
 * once there are any: the portal renders its children after it mounts.
 */
const useWhenFound = <E extends Element>(
  selector: string,
  callback: (elements: E[]) => void,
): void => {
  useLayoutEffect(() => {
    let frame = 0;
    let tries = 0;
    const find = () => {
      const elements = [...document.querySelectorAll<E>(selector)];
      if (elements.length) {
        callback(elements);
      } else if (tries < 120) {
        tries += 1;
        frame = requestAnimationFrame(find);
      }
    };
    find();

    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selector]);
};

/**
 * Sets `data-vr-state` on the elements of the document that match
 * `selector` once they are rendered: parts rendered into a portal, which no
 * element of the story contains.
 */
const StatesOnMount: React.FC<{ selector: string; state: string }> = ({
  selector,
  state,
}) => {
  useWhenFound(selector, (elements) =>
    elements.forEach((element) => element.setAttribute('data-vr-state', state)),
  );

  return null;
};

/** Clicks the descendants of its children that match `target` once mounted. */
const ClickOnMount: React.FC<
  React.PropsWithChildren<{ target: string; focus?: boolean }>
> = ({ target, focus = false, children }) => {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    ref.current?.querySelectorAll<HTMLElement>(target).forEach((element) => {
      if (focus) {
        element.focus();
      }
      element.click();
    });
  }, [target, focus]);

  return (
    <div
      ref={ref}
      style={{ display: 'contents' }}
    >
      {children}
    </div>
  );
};

/** Scrolls the scrollable descendants of its children to their end. */
const ScrollToEndOnMount: React.FC<React.PropsWithChildren> = ({
  children,
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    ref.current?.querySelectorAll<HTMLElement>('*').forEach((element) => {
      if (element.scrollWidth > element.clientWidth + 1) {
        element.scrollLeft = element.scrollWidth;
        element.dispatchEvent(new Event('scroll'));
      }
    });
  }, []);

  return <div ref={ref}>{children}</div>;
};

/**
 * Pauses the SVG animations of the document (the spinners of Loader and
 * LoaderCircularGradientIcon, also in the portal) at the same moment, so
 * that the screenshots of two builds show the same frame; the CSS
 * animations are stopped by the screenshot script. A decorator of the
 * stories.
 */
export const PausedSvgAnimations: React.FC = () => {
  useLayoutEffect(() => {
    const pause = () =>
      document.querySelectorAll('svg').forEach((svg) => {
        svg.pauseAnimations();
        svg.setCurrentTime(0.3);
      });
    pause();
    // Again once the SVG timelines have surely started and been painted, and
    // after the portals and the lists have rendered.
    window.addEventListener('load', pause);
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(pause);
    });
    const timeout = setTimeout(pause, 150);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
      window.removeEventListener('load', pause);
    };
  }, []);

  return null;
};

const longKey =
  '315f5bdb76d078c43b8ac0064e4a0164612b1fce77c869345bfc94c75894edd3315f5bdb76d078c43b8ac0064e4a0164612b1fce77c869345bfc94c75894edd3';

// DeveloperKey, DeveloperKeys

// Like the admin app: a key with a frame of its own.
const OverriddenDeveloperKey = styled(DeveloperKey)`
  border-color: #ff8800;
  padding: 10px;
`;

const noop = () => {};

export const DeveloperKeyMatrix: React.FC = () => (
  <Page>
    <Row>
      <Cell>
        <Label>children</Label>
        <DeveloperKey id="1">{longKey}</DeveloperKey>
      </Cell>
      <Cell>
        <Label>short, label</Label>
        <DeveloperKey
          id="2"
          label="Ключ №1"
        >
          315f5bdb76d078c4
        </DeveloperKey>
      </Cell>
      <Cell>
        <Label>label, onDelete</Label>
        <DeveloperKey
          id="3"
          label="Ключ №2"
          onDelete={noop}
        >
          {longKey}
        </DeveloperKey>
      </Cell>
      <Cell>
        <Label>skeleton</Label>
        <DeveloperKey
          id="4"
          skeleton
        />
      </Cell>
      <Cell>
        <Label>skeleton, label, onDelete</Label>
        <DeveloperKey
          id="5"
          label="Ключ №3"
          skeleton
          onDelete={noop}
        />
      </Cell>
      <Cell>
        <Label>styled(DeveloperKey), tabIndex -1</Label>
        <OverriddenDeveloperKey
          id="6"
          tabIndex={-1}
          onDelete={noop}
        >
          {longKey}
        </OverriddenDeveloperKey>
      </Cell>
      <Cell>
        <Label>copied (clicked)</Label>
        <ClickOnMount target="[tabindex='0']">
          <DeveloperKey
            id="7"
            label="Скопировано"
            onCopy={noop}
          >
            {longKey}
          </DeveloperKey>
        </ClickOnMount>
      </Cell>
      <Cell>
        <Label>focused and clicked</Label>
        <ClickOnMount
          target="[tabindex='0']"
          focus
        >
          <DeveloperKey
            id="8"
            onCopy={noop}
          >
            {longKey}
          </DeveloperKey>
        </ClickOnMount>
      </Cell>
    </Row>
    <Row>
      {states.map((state) => (
        <Cell key={state}>
          <Label>key {state}</Label>
          <ForceState
            state={state}
            target="[tabindex]"
          >
            <DeveloperKey
              id={state}
              onDelete={noop}
            >
              {longKey}
            </DeveloperKey>
          </ForceState>
        </Cell>
      ))}
      <Cell>
        <Label>key focus</Label>
        <ForceState
          state="focus"
          target="[tabindex]"
        >
          <DeveloperKey id="focus">{longKey}</DeveloperKey>
        </ForceState>
      </Cell>
      {states.map((state) => (
        <Cell key={state}>
          <Label>delete button {state}</Label>
          <ForceState
            state={state}
            target="button"
          >
            <DeveloperKey
              id={state}
              onDelete={noop}
            >
              {longKey}
            </DeveloperKey>
          </ForceState>
        </Cell>
      ))}
      {states.map((state) => (
        <Cell key={state}>
          <Label>skeleton {state}</Label>
          <ForceState
            state={state}
            target="[tabindex], button"
          >
            <DeveloperKey
              id={state}
              skeleton
              onDelete={noop}
            />
          </ForceState>
        </Cell>
      ))}
    </Row>
    <Row>
      <WideCell>
        <Label>DeveloperKeys: title, children, add</Label>
        <Frame>
          <DeveloperKeys
            title="Ключи API"
            add={<AddDeveloperKeyButton>Добавить ключ</AddDeveloperKeyButton>}
          >
            <DeveloperKey
              id="1"
              label="Ключ №1"
              onDelete={noop}
            >
              {longKey}
            </DeveloperKey>
            <DeveloperKey
              id="2"
              label="Ключ №2"
            >
              315f5bdb76d078c4
            </DeveloperKey>
          </DeveloperKeys>
        </Frame>
      </WideCell>
      <WideCell>
        <Label>DeveloperKeys: empty, no title</Label>
        <Frame>
          <DeveloperKeys
            empty={<Typography>Ключей пока нет</Typography>}
            add={
              <>
                <AddDeveloperKeyButton>Добавить ключ</AddDeveloperKeyButton>
                <AddDeveloperKeyButton disabled>Ещё</AddDeveloperKeyButton>
              </>
            }
          />
        </Frame>
      </WideCell>
      <WideCell>
        <Label>DeveloperKeys: skeleton</Label>
        <Frame>
          <DeveloperKeys
            title="Ключи API"
            add={
              <AddDeveloperKeyButton disabled>
                Добавить ключ
              </AddDeveloperKeyButton>
            }
          >
            {[0, 1, 2].map((index) => (
              <DeveloperKey
                id={String(index)}
                key={index}
                skeleton
              />
            ))}
          </DeveloperKeys>
        </Frame>
      </WideCell>
      <WideCell>
        <Label>the exported parts</Label>
        <Frame>
          <DeveloperKeysStyled>
            <DeveloperKeysHeader>
              <DeveloperKeysIcon />
              <DeveloperKeysTitle>Заголовок</DeveloperKeysTitle>
            </DeveloperKeysHeader>
            <DeveloperKeyList>
              <DeveloperKey id="1">{longKey}</DeveloperKey>
            </DeveloperKeyList>
            <DeveloperKeysButtons>
              <AddDeveloperKeyButton>Добавить</AddDeveloperKeyButton>
              <Button>Кнопка</Button>
            </DeveloperKeysButtons>
          </DeveloperKeysStyled>
        </Frame>
      </WideCell>
      {states.map((state) => (
        <Cell key={state}>
          <Label>AddDeveloperKeyButton {state}</Label>
          <ForceState
            state={state}
            target="button"
          >
            <DeveloperKeysButtons>
              <AddDeveloperKeyButton>Добавить ключ</AddDeveloperKeyButton>
            </DeveloperKeysButtons>
          </ForceState>
        </Cell>
      ))}
    </Row>
  </Page>
);

// DescriptionCard, DescriptionCardGrid

const cardTitle = 'ChatGPT: Удобство в Telegram';
const cardText =
  'Создайте потрясающий опыт взаимодействия с искусственным интеллектом, используя Midjourney и ChatGPT для различных потребностей.';

// Like nextjs-client: a title with an icon, a card with its own heights.
const IconTitle = styled(DescriptionCardTitle)`
  display: flex;
  align-items: center;
  column-gap: 10px;
`;

const HeightCard = styled(DescriptionCard)`
  ${({ theme }) => css`
    @media (${theme.mobile.maxWidth} < width <= ${theme.tablet.maxWidth}) {
      height: calc(460px / var(--bothub-scale, 1));
    }
    @media (max-width: ${theme.mobile.maxWidth}) {
      height: 500px;
    }
  `}
`;

const AreaCard = styled(DescriptionCard).attrs({ variant: 'secondary' })`
  border: 1px dashed #ff8800;
`;

const CardImage = styled.div`
  position: absolute;
  bottom: 0;
  right: 0;
  width: 140px;
  height: 90px;
  background: linear-gradient(135deg, #3a6df0, #ff8800);
  border-radius: 12px 0 0 0;
`;

const CardList: React.FC = () => (
  <DescriptionCardUlStyled>
    {[
      'Индивидуальный подход к вашей команде',
      'Приоритетная поддержка',
      'Аналитика и прозрачное лимитирование токенов по членам команды',
    ].map((item) => (
      <DescriptionCardLiStled key={item}>
        <CheckCircleIcon />
        <DescriptionCardLiContent>{item}</DescriptionCardLiContent>
      </DescriptionCardLiStled>
    ))}
  </DescriptionCardUlStyled>
);

const CardButtons: React.FC = () => (
  <DescriptionCardButtonsWrapper>
    <DescriptionCardButton startIcon={<TgCircleIcon />}>
      Telegram
    </DescriptionCardButton>
    <DescriptionCardButton
      component="a"
      href="#mail"
      startIcon={<EmailCircleIcon />}
    >
      E-Mail
    </DescriptionCardButton>
  </DescriptionCardButtonsWrapper>
);

const variants: DescriptionCardVariant[] = [
  'main',
  'secondary',
  'tertiary',
  'quaternary',
];

const cardTypes: (TDescriptionCard | undefined)[] = [
  undefined,
  'collaborate',
  'products',
];

const hoverStyle = {
  '--description-card-hover-x': '120px',
  '--description-card-hover-y': '40px',
} as React.CSSProperties;

export const DescriptionCardMatrix: React.FC = () => (
  <Page>
    <Row>
      {variants.map((variant) => (
        <Cell key={variant}>
          <Label>{variant}: strings</Label>
          <DescriptionCard
            variant={variant}
            title={cardTitle}
            text={cardText}
          />
        </Cell>
      ))}
      {variants.map((variant) => (
        <Cell key={variant}>
          <Label>{variant}: nodes, children, icon</Label>
          <DescriptionCard
            variant={variant}
            icon={<LinksIcon size={32} />}
            title={
              <IconTitle>
                <InfoIcon />
                {cardTitle}
              </IconTitle>
            }
            text={<DescriptionCardText>{cardText}</DescriptionCardText>}
          >
            <CardButtons />
          </DescriptionCard>
        </Cell>
      ))}
      {variants.map((variant) => (
        <Cell key={variant}>
          <Label>{variant}: tertiary parts, hover position</Label>
          <DescriptionCard
            variant={variant}
            style={hoverStyle}
            title={
              <DescriptionCardTertiaryTitle>
                {cardTitle}
              </DescriptionCardTertiaryTitle>
            }
            text={
              <DescriptionCardTertiaryText>
                {cardText}
              </DescriptionCardTertiaryText>
            }
          />
        </Cell>
      ))}
    </Row>
    <Row>
      {cardTypes.map((type) => (
        <Cell key={String(type)}>
          <Label>main, descriptionCardType {String(type)}</Label>
          <DescriptionCard
            descriptionCardType={type}
            title={cardTitle}
            text={cardText}
          >
            <CardImage />
            <CardList />
            <CardButtons />
          </DescriptionCard>
        </Cell>
      ))}
      <Cell>
        <Label>secondary, descriptionCardType collaborate</Label>
        <DescriptionCard
          variant="secondary"
          descriptionCardType="collaborate"
          title={cardTitle}
          text={cardText}
        >
          <CardImage />
          <CardButtons />
        </DescriptionCard>
      </Cell>
      <Cell>
        <Label>styled(DescriptionCard) heights</Label>
        <HeightCard
          descriptionCardType="products"
          title={<IconTitle>{cardTitle}</IconTitle>}
          text={cardText}
        >
          <CardButtons />
        </HeightCard>
      </Cell>
      <Cell>
        <Label>styled(DescriptionCard).attrs, className, id</Label>
        <AreaCard
          className="custom"
          id="card"
          title={cardTitle}
          text={cardText}
        >
          <CardImage />
        </AreaCard>
      </Cell>
    </Row>
    <Row>
      {variants.map((variant) => (
        <Cell key={variant}>
          <Label>{variant}: the exported parts</Label>
          <DescriptionCardStyled
            $variant={variant}
            $descriptionCardType="collaborate"
          >
            <DescriptionCardBorderWrapper $variant={variant}>
              <DescriptionCardBackgroundWrapper $variant={variant}>
                <DescriptionCardBackground $variant={variant} />
                <DescriptionCardContent $variant={variant}>
                  <DescriptionCardTitle>{cardTitle}</DescriptionCardTitle>
                  <DescriptionCardTertiaryTitle>
                    {cardTitle}
                  </DescriptionCardTertiaryTitle>
                  <DescriptionCardText>{cardText}</DescriptionCardText>
                  <DescriptionCardTertiaryText>
                    {cardText}
                  </DescriptionCardTertiaryText>
                  <CardList />
                  <CardButtons />
                </DescriptionCardContent>
              </DescriptionCardBackgroundWrapper>
            </DescriptionCardBorderWrapper>
          </DescriptionCardStyled>
        </Cell>
      ))}
    </Row>
  </Page>
);

const GridCard: React.FC<{ index: number }> = ({ index }) => (
  <DescriptionCard
    variant="secondary"
    title={`${index + 1}. ${cardTitle}`}
    text={cardText}
  />
);

const OverriddenGrid = styled(DescriptionCardGrid)`
  gap: 8px;
  border: 1px dashed #ff8800;
`;

export const DescriptionCardGridMatrix: React.FC = () => (
  <Page>
    {[undefined, 1, 2, 3, 4, 5].map((columns) => (
      <Cell
        key={String(columns)}
        style={{ maxWidth: '100%' }}
      >
        <Label>columns {String(columns)}</Label>
        <DescriptionCardGrid columns={columns}>
          {[0, 1, 2, 3, 4].map((index) => (
            <GridCard
              key={index}
              index={index}
            />
          ))}
        </DescriptionCardGrid>
      </Cell>
    ))}
    <Cell style={{ maxWidth: '100%' }}>
      <Label>styled(DescriptionCardGrid), className, tertiary cards</Label>
      <OverriddenGrid
        columns={3}
        className="custom"
      >
        {[0, 1, 2].map((index) => (
          <DescriptionCard
            key={index}
            variant="tertiary"
            title={cardTitle}
            text={cardText}
          />
        ))}
      </OverriddenGrid>
    </Cell>
  </Page>
);

// Notification, Notifications

// The progress bar of `autoClose` stopped at its middle, without its CSS
// animation (a finished one would close the notification): the same frame
// in both builds.
const FrozenProgress = createGlobalStyle`
  [style*='animation-duration'] {
    animation: none !important;
    transform: scaleX(0.5) !important;
  }
`;

const notificationVariants: NotificationVariant[] = [
  'info',
  'warn',
  'error',
  'success',
  'loading',
];

// Like the client app: a notification with rules of its own.
const OverriddenNotification = styled(Notification)`
  max-width: 420px;
  border-color: #ff8800;
`;

const longTitle =
  'Очень длинный заголовок уведомления, который не помещается в две строки и обрезается многоточием в конце второй строки';

const longText = Array.from(
  { length: 20 },
  (_, index) => `Строка ${index + 1} длинного текста уведомления`,
).join('\n');

export const NotificationMatrix: React.FC = () => (
  <Page>
    <FrozenProgress />
    <Row>
      {notificationVariants.map((variant) => (
        <Cell key={variant}>
          <Label>{variant}: title</Label>
          <Notification
            variant={variant}
            title="Системное уведомление"
            autoClose={false}
          />
          <Label>{variant}: title, text, autoClose</Label>
          <Notification
            variant={variant}
            title="Системное уведомление"
          >
            Это сообщение в системном уведомлении для юзеров.
          </Notification>
        </Cell>
      ))}
    </Row>
    <Row>
      <Cell>
        <Label>children only</Label>
        <Notification autoClose={false}>
          Скопировано в буфер обмена
        </Notification>
      </Cell>
      <Cell>
        <Label>title, node children (NotificationText)</Label>
        <Notification
          title="Буфер обмена"
          autoClose={false}
        >
          <NotificationText>Текст узлом: NotificationText</NotificationText>
        </Notification>
      </Cell>
      <Cell>
        <Label>long title, long text</Label>
        <Notification
          title={longTitle}
          autoClose={false}
        >
          {longText}
        </Notification>
      </Cell>
      <Cell>
        <Label>styled(Notification), className</Label>
        <OverriddenNotification
          className="custom"
          variant="success"
          title="Перекрытие"
          autoClose={7000}
        >
          Текст уведомления
        </OverriddenNotification>
      </Cell>
      <Cell>
        <Label>NotificationText alone, innerHTML</Label>
        <NotificationText>{longText}</NotificationText>
        <NotificationText
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: '<b>HTML</b> текст' }}
        />
      </Cell>
      {states.map((state) => (
        <Cell key={state}>
          <Label>close button {state}</Label>
          <ForceState
            state={state}
            target="button"
          >
            <Notification
              title="Системное уведомление"
              closeAriaLabel="Закрыть"
            >
              Текст
            </Notification>
          </ForceState>
        </Cell>
      ))}
      <Cell>
        <Label>hover (the progress pauses)</Label>
        <ForceState
          state="hover"
          target="div"
        >
          <Notification
            variant="warn"
            title="Пауза"
          />
        </ForceState>
      </Cell>
    </Row>
  </Page>
);

export const NotificationListMatrix: React.FC = () => (
  <>
    <FrozenProgress />
    <Notifications
      className="custom"
      aria-label="Уведомления"
    >
      {notificationVariants.map((variant, index) => (
        <Notification
          key={variant}
          variant={variant}
          title={`Уведомление ${variant}`}
          autoClose={index % 2 === 0 ? false : 4000}
        >
          {index % 2 === 0 ? 'Это сообщение в системном уведомлении.' : null}
        </Notification>
      ))}
    </Notifications>
  </>
);

// Table

const TableHeadRows: React.FC = () => (
  <TableHead>
    <TableRow>
      <TableCell
        size="sm"
        colSpan={2}
      />
      <TableCell
        size="sm"
        colSpan={2}
      >
        <TableCellText>
          Стоимость в Caps
          <Tooltip label="Caps - это внутрення валюта БотаХаб.">
            <Button variant="text">
              <InfoIcon />
            </Button>
          </Tooltip>
        </TableCellText>
      </TableCell>
      <TableCell
        size="sm"
        colSpan={2}
      >
        Стоимость в руб
      </TableCell>
    </TableRow>
    <TableRow>
      <TableCell>Модель</TableCell>
      <TableCell>{'Размер контекста\n(в токенах)'}</TableCell>
      <TableCell>{'Стоимость промта\n(за 1 токен)'}</TableCell>
      <TableCell>{'Стоимость ответа\n(за 1 токен)'}</TableCell>
      <TableCell>{'Стоимость промта\n(за 1к токенов)'}</TableCell>
      <TableCell>{'Стоимость ответа\n(за 1к токенов)'}</TableCell>
    </TableRow>
  </TableHead>
);

const tableRows = [
  ['GPT-3.5', '4 095', '1', '1', '0,2', '0,2'],
  ['GPT-4', '8 191', '30', '30', '6', '6'],
  ['Claude V2', '100 000', '15', '15', '3', '3'],
];

const TableBodyRows: React.FC<{ skeleton?: boolean }> = ({ skeleton }) => (
  <TableBody>
    {tableRows.map((row) => (
      <TableRow key={row[0]}>
        {row.map((value, index) => (
          <TableCell key={index}>
            {skeleton ? <TableCellSkeleton /> : value}
          </TableCell>
        ))}
      </TableRow>
    ))}
  </TableBody>
);

// Like the client app: a table as wide as its content, the shadows in the
// color of its block.
const ClientTable = styled(Table).attrs(({ theme }) => ({
  scrollShadows: {
    color: theme.colors.grayScale.gray4,
  },
}))`
  width: auto;
  max-width: 100%;
  margin-top: 20px;
`;

// Like the admin app: a selected row and cells of its own.
const SelectedRow = styled(TableRow)<{ $selected?: boolean }>`
  ${({ $selected }) =>
    $selected &&
    css`
      td {
        background: #2a3550;
      }
    `}
`;

const OwnCell = styled(TableCell)`
  text-align: left;
  color: #ff8800;
`;

const NarrowFrame = styled.div`
  width: 420px;
  max-width: 100%;
  border: 1px dashed #555;
`;

export const TableMatrix: React.FC = () => (
  <Page>
    <WideCell>
      <Label>head and body</Label>
      <Table>
        <TableHeadRows />
        <TableBodyRows />
      </Table>
    </WideCell>
    <WideCell>
      <Label>fullWidth, skeleton cells</Label>
      <Table fullWidth>
        <TableHeadRows />
        <TableBodyRows skeleton />
      </Table>
    </WideCell>
    <Row>
      <Cell>
        <Label>narrow: scrolls, right shadow</Label>
        <NarrowFrame>
          <Table>
            <TableHeadRows />
            <TableBodyRows />
          </Table>
        </NarrowFrame>
      </Cell>
      <Cell>
        <Label>narrow, scrolled to the end: left shadow</Label>
        <NarrowFrame>
          <ScrollToEndOnMount>
            <Table>
              <TableHeadRows />
              <TableBodyRows />
            </Table>
          </ScrollToEndOnMount>
        </NarrowFrame>
      </Cell>
      <Cell>
        <Label>narrow, scrollShadows color and size</Label>
        <NarrowFrame>
          <Table scrollShadows={{ color: '#ff8800', size: 30 }}>
            <TableHeadRows />
            <TableBodyRows />
          </Table>
        </NarrowFrame>
      </Cell>
      <Cell>
        <Label>styled(Table) like client, narrow</Label>
        <NarrowFrame>
          <ClientTable>
            <TableHeadRows />
            <TableBodyRows />
          </ClientTable>
        </NarrowFrame>
      </Cell>
    </Row>
    <Row>
      <Cell>
        <Label>body only, sm cells</Label>
        <Table>
          <TableBody>
            {tableRows.map((row) => (
              <TableRow key={row[0]}>
                {row.slice(0, 3).map((value, index) => (
                  <TableCell
                    key={index}
                    size="sm"
                  >
                    {value}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Cell>
      <Cell>
        <Label>head only, one row</Label>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Один</TableCell>
              <TableCell>Два</TableCell>
            </TableRow>
          </TableHead>
        </Table>
      </Cell>
      <Cell>
        <Label>styled(TableRow), styled(TableCell), className, style</Label>
        <Table
          className="custom"
          style={{ maxWidth: 400 }}
        >
          <TableBody>
            <SelectedRow $selected>
              <OwnCell>Выбрано</OwnCell>
              <TableCell
                className="cell"
                style={{ padding: 4 }}
              >
                style
              </TableCell>
            </SelectedRow>
            <SelectedRow>
              <OwnCell>Не выбрано</OwnCell>
              <TableCell>
                <Typography variant="body-s-medium">узел</Typography>
              </TableCell>
            </SelectedRow>
          </TableBody>
        </Table>
      </Cell>
      <Cell>
        <Label>empty table: nothing</Label>
        <Frame>
          <Table />
        </Frame>
      </Cell>
      <Cell>
        <Label>the exported parts</Label>
        <TableStyled>
          <TableContent $fullWidth>
            <TableHead>
              <TableRow>
                <TableCellStyled $size="sm">sm</TableCellStyled>
                <TableCellStyled $size="md">
                  <TableCellText>md</TableCellText>
                </TableCellStyled>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCellStyled $size="md">
                  <TableCellSkeleton />
                </TableCellStyled>
                <TableCellStyled $size="md">
                  <TableCellText>текст</TableCellText>
                </TableCellStyled>
              </TableRow>
            </TableBody>
          </TableContent>
        </TableStyled>
      </Cell>
    </Row>
  </Page>
);

// UploadedFile

const sizeInBytes = 3 * 1024 * 1024;

interface FileVariant {
  label: string;
  props: UploadedFileProps;
}

const DoneLabel: React.FC = () => {
  const theme = useTheme();

  return (
    <UploadedFileStatusChip>
      <UploadedFileStatusChipText $status="done">
        Загрузка завершена
      </UploadedFileStatusChipText>
      <CheckSmallIcon
        fill={theme.colors.accent.primary}
        size={18}
      />
    </UploadedFileStatusChip>
  );
};

const fileStatuses: UploadedFileStatus[] = [
  'in-progress',
  'paused',
  'done',
  'error',
];

const fileVariants: FileVariant[] = [
  ...fileStatuses.map(
    (status): FileVariant => ({
      label: `primary ${status}`,
      props: {
        filename: 'Table Name.xls',
        sizeInBytes,
        progress: 30,
        status,
        doneLabel: 'Загрузка завершена',
        errorLabel: 'Ошибка',
        onPause: noop,
        onResume: noop,
        onRetry: noop,
        onDelete: { action: noop },
      },
    }),
  ),
  ...fileStatuses.map(
    (status): FileVariant => ({
      label: `secondary ${status}`,
      props: {
        variant: 'secondary',
        filename: 'Table Name.xls',
        progress: 66,
        status,
        doneLabel: 'Готово',
        errorLabel: 'Ошибка',
        onPause: noop,
        onResume: noop,
        onRetry: noop,
        onDelete: noop,
      },
    }),
  ),
  {
    label: 'primary done, node label, 100%',
    props: {
      filename: 'Очень длинное имя файла для проверки переноса.xls',
      sizeInBytes: 1536,
      progress: 100,
      doneLabel: <DoneLabel />,
      onDelete: { action: noop },
    },
  },
  {
    label: 'primary error 100%, no delete',
    props: {
      filename: 'Table Name.xls',
      sizeInBytes: 0,
      progress: 100,
      status: 'error',
      errorLabel: <Typography variant="body-s-medium">Узел ошибки</Typography>,
    },
  },
  {
    label: 'primary in-progress, waitUpload, delete disabled',
    props: {
      filename: 'Table Name.xls',
      sizeInBytes,
      progress: 0,
      status: 'in-progress',
      waitUpload: true,
      onDelete: { action: noop, disabled: true },
    },
  },
  {
    label: 'secondary loading, delete disabled',
    props: {
      variant: 'secondary',
      filename: 'Table Name.xls',
      progress: 66,
      status: 'in-progress',
      loading: true,
      onPause: noop,
      onDelete: { action: noop, disabled: true },
    },
  },
  {
    label: 'secondary loading, bottomContent',
    props: {
      variant: 'secondary',
      filename: 'Table Name.xls',
      progress: 100,
      status: 'done',
      loading: true,
      bottomContent: <Typography>Bottom content</Typography>,
    },
  },
  {
    label: 'primary fullWidth, className',
    props: {
      filename: 'Table Name.xls',
      sizeInBytes,
      progress: 45,
      status: 'paused',
      fullWidth: true,
      className: 'custom',
      onResume: noop,
    },
  },
  {
    label: 'secondary fullWidth',
    props: {
      variant: 'secondary',
      filename: 'Table Name.xls',
      progress: 100,
      status: 'in-progress',
      fullWidth: true,
    },
  },
];

// Like nextjs-client: a file of another color, a status hidden on mobile.
const OverriddenUploadedFile = styled(UploadedFile)`
  background-color: ${({ theme }) => theme.colors.grayScale.gray7};
`;

const MobileHiddenChipText = styled(UploadedFileStatusChipText)`
  @media (max-width: ${({ theme }) => theme.mobile.maxWidth}) {
    display: none;
  }
`;

export const UploadedFileMatrix: React.FC = () => (
  <Page>
    <Row>
      {fileVariants.map(({ label, props }) => (
        <Cell key={label}>
          <Label>{label}</Label>
          <UploadedFile {...props} />
        </Cell>
      ))}
      <Cell>
        <Label>styled(UploadedFile)</Label>
        <OverriddenUploadedFile
          filename="Table Name.xls"
          sizeInBytes={sizeInBytes}
          progress={30}
          status="done"
          doneLabel={
            <UploadedFileStatusChip>
              <MobileHiddenChipText $status="done">Готово</MobileHiddenChipText>
            </UploadedFileStatusChip>
          }
        />
      </Cell>
    </Row>
    <Row>
      {(['done', 'error', 'in-progress', 'paused'] as const).map((status) => (
        <UploadedFileStatusChip key={status}>
          <UploadedFileStatusChipText $status={status}>
            {status}
          </UploadedFileStatusChipText>
        </UploadedFileStatusChip>
      ))}
    </Row>
    <Row>
      {states.map((state) => (
        <Cell key={state}>
          <Label>buttons {state}</Label>
          <ForceState
            state={state}
            target="button"
          >
            <UploadedFile
              filename="Table Name.xls"
              sizeInBytes={sizeInBytes}
              progress={30}
              status="in-progress"
              onPause={noop}
              onDelete={noop}
            />
            <UploadedFile
              filename="Table Name.xls"
              sizeInBytes={sizeInBytes}
              progress={30}
              status="error"
              errorLabel="Ошибка"
              onRetry={noop}
              onDelete={{ action: noop, disabled: true }}
            />
          </ForceState>
        </Cell>
      ))}
    </Row>
  </Page>
);

// ImageFullScreen

const images: ImageFullScreenData = [
  { id: 'image1', url: image1, width: 1024, height: 1024 },
  { id: 'image2', url: image2, width: 1024, height: 1024 },
  { id: 'image3', url: image3, width: 1024, height: 1024 },
  { id: 'image4', url: image4, width: 1024, height: 1024 },
];

const author = (
  <ImageFullScreenAuthor>
    <ImageFullScreenAuthorAvatar>
      <MjWhiteIcon />
    </ImageFullScreenAuthorAvatar>
    <ImageFullScreenAuthorName>Midjourney</ImageFullScreenAuthorName>
    <ImageFullScreenAuthorTag>6.0</ImageFullScreenAuthorTag>
  </ImageFullScreenAuthor>
);

const toolbar = (
  <ImageFullScreenToolbar>
    <AdaptiveButton startIcon={<DownloadImgIcon />}>
      Скачать изображение
    </AdaptiveButton>
  </ImageFullScreenToolbar>
);

// The transitions of the zoom and the carousel end at once: the same frame
// in both builds.
const NoTransitions = createGlobalStyle`
  [role='dialog'] * {
    transition: none !important;
  }
`;

export const ImageFullScreenStory: React.FC<
  Omit<ImageFullScreenProps, 'open'> & {
    states?: { selector: string; state: string }[];
    zoom?: boolean;
  }
> = ({ states: forcedStates = [], zoom = false, ...props }) => {
  // The image of the active slide: the one in the middle of the rendered
  // ones, or the only one.
  useWhenFound<HTMLElement>(
    zoom ? "[role='dialog'] img[src]:not([data-index])" : ':not(*)',
    (images) =>
      images[Math.floor(images.length / 2)].parentElement?.dispatchEvent(
        new MouseEvent('dblclick', { bubbles: true }),
      ),
  );

  return (
    <>
      <NoTransitions />
      <Background />
      <ImageFullScreen
        open
        {...props}
      />
      {forcedStates.map(({ selector, state }) => (
        <StatesOnMount
          key={selector}
          selector={selector}
          state={state}
        />
      ))}
    </>
  );
};

const BackgroundCards = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 8px;
  padding: 8px;
`;

const BackgroundCard = styled.div`
  padding: 12px;
  border-radius: 12px;
  background: #3a6df0;
  color: #fff;
  font-size: 13px;
  line-height: 18px;
`;

const Background: React.FC = () => (
  <BackgroundCards>
    {Array.from({ length: 24 }, (_, index) => (
      <BackgroundCard key={index}>
        Карточка {index + 1}: текст под затемнением
      </BackgroundCard>
    ))}
  </BackgroundCards>
);

export const ImageFullScreenSingle: React.FC = () => (
  <ImageFullScreenStory data={[{ url: image, width: 512, height: 512 }]} />
);

export const ImageFullScreenToolbarStory: React.FC = () => (
  <ImageFullScreenStory
    data={[{ url: image, width: 512, height: 512 }]}
    author={author}
    toolbar={toolbar}
  />
);

export const ImageFullScreenCarousel: React.FC = () => (
  <ImageFullScreenStory
    data={images}
    item="image2"
    author={author}
    toolbar={toolbar}
  />
);

export const ImageFullScreenFirst: React.FC = () => (
  <ImageFullScreenStory
    data={images.slice(0, 3)}
    item={images[0]}
    toolbar={toolbar}
  />
);

export const ImageFullScreenButtonStates: React.FC<{ state: string }> = ({
  state,
}) => (
  <ImageFullScreenStory
    data={images}
    item="image2"
    author={author}
    toolbar={toolbar}
    states={[
      { selector: "[role='dialog'] button", state },
      { selector: "[role='dialog'] img[data-index='0']", state },
    ]}
  />
);

export const ImageFullScreenZoom: React.FC = () => (
  <ImageFullScreenStory
    data={images}
    item="image2"
    toolbar={toolbar}
    zoom
  />
);

export const ImageFullScreenLoading: React.FC = () => (
  <ImageFullScreenStory
    data={[
      { id: 'a', url: 'missing-image-a.png', width: 1024, height: 768 },
      { id: 'b', url: 'missing-image-b.png', width: 300, height: 300 },
    ]}
    item="a"
    author={author}
  />
);

export const ImageFullScreenPartsMatrix: React.FC = () => (
  <Page>
    <WideCell>
      <Label>top block: author, toolbar</Label>
      <ImageFullScreenTopBlock>
        <ImageFullScreenTopBlockContent>
          {author}
          {toolbar}
        </ImageFullScreenTopBlockContent>
      </ImageFullScreenTopBlock>
    </WideCell>
    <WideCell>
      <Label>preview: active, inactive, hover, skeleton</Label>
      <ImageFullScreenPreview>
        <ImageFullScreenPreviewImages>
          {images.map((item, index) => (
            <ImageFullScreenPreviewImageWrapper key={item.url}>
              <ImageFullScreenPreviewImage
                $active={index === 1}
                src={item.url}
                alt={item.id}
                data-vr-state={index === 2 ? 'hover' : undefined}
              />
            </ImageFullScreenPreviewImageWrapper>
          ))}
          <ImageFullScreenPreviewImageWrapper>
            <ImageFullScreenPreviewImage
              $active={false}
              src="missing-preview.png"
            />
          </ImageFullScreenPreviewImageWrapper>
        </ImageFullScreenPreviewImages>
      </ImageFullScreenPreview>
    </WideCell>
    <WideCell>
      <Label>carousel buttons, $imageWidth 200</Label>
      <Frame style={{ position: 'relative', height: 80, overflow: 'hidden' }}>
        <ImageFullScreenCarouselButtons $imageWidth={200}>
          <ImageFullScreenCarouselPrevButton disabled />
          <ImageFullScreenCarouselNextButton />
        </ImageFullScreenCarouselButtons>
      </Frame>
    </WideCell>
  </Page>
);

// PromptCard, Prompts

const promptText =
  'Мне нужен [тип блогового поста], который напрямую обратится к моему [идеальному покупателю] и убедит его совершить [желаемое действие] на моем [сайте/продукте].';

const OverriddenPromptCard = styled(PromptCard)`
  max-width: 300px;
  background: #2a3550;
`;

export const PromptMatrix: React.FC = () => (
  <Page>
    <Row>
      <Cell>
        <Label>basic</Label>
        <PromptCard>{promptText}</PromptCard>
      </Cell>
      <Cell>
        <Label>short</Label>
        <PromptCard>Короткий промпт</PromptCard>
      </Cell>
      <Cell>
        <Label>styled(PromptCard), tabIndex -1</Label>
        <OverriddenPromptCard tabIndex={-1}>{promptText}</OverriddenPromptCard>
      </Cell>
      <Cell>
        <Label>copied (clicked)</Label>
        <ClickOnMount target="[tabindex='0']">
          <PromptCard onCopy={noop}>{promptText}</PromptCard>
        </ClickOnMount>
      </Cell>
      <Cell>
        <Label>focused</Label>
        <ClickOnMount
          target="[tabindex='0']"
          focus
        >
          <PromptCard>{promptText}</PromptCard>
        </ClickOnMount>
      </Cell>
      {[...states, 'focus'].map((state) => (
        <Cell key={state}>
          <Label>{state}</Label>
          <ForceState
            state={state}
            target="[tabindex]"
          >
            <PromptCard>{promptText}</PromptCard>
          </ForceState>
        </Cell>
      ))}
    </Row>
    <WideCell>
      <Label>Prompts: label, className</Label>
      <Prompts
        label="Промпты для написания блога"
        className="custom"
      >
        <PromptCard>{promptText}</PromptCard>
        <PromptCard>Короткий промпт</PromptCard>
        <PromptCard>{promptText}</PromptCard>
      </Prompts>
    </WideCell>
    <WideCell>
      <Label>Prompts: no label</Label>
      <Prompts>
        <PromptCard>{promptText}</PromptCard>
        <PromptCard>Короткий промпт</PromptCard>
      </Prompts>
    </WideCell>
  </Page>
);

// A nested provider with its own colors over the page theme, and the other
// mode: the colors follow the nearest provider (the parts that are not
// rendered into a portal).
const NestedContent: React.FC = () => (
  <Row>
    <Cell>
      <DeveloperKey
        id="1"
        label="Ключ"
        onDelete={noop}
      >
        {longKey}
      </DeveloperKey>
      <PromptCard>{promptText}</PromptCard>
      <Notification
        variant="success"
        title="Уведомление"
        autoClose={false}
      >
        Текст
      </Notification>
    </Cell>
    <Cell>
      <UploadedFile
        filename="Table Name.xls"
        sizeInBytes={sizeInBytes}
        progress={30}
        status="error"
        errorLabel="Ошибка"
        onDelete={noop}
      />
      <UploadedFile
        variant="secondary"
        filename="Table Name.xls"
        progress={100}
        status="done"
        doneLabel="Готово"
        loading
      />
      <NarrowFrame>
        <Table>
          <TableHeadRows />
          <TableBodyRows />
        </Table>
      </NarrowFrame>
    </Cell>
    <Cell>
      <DescriptionCard
        variant="tertiary"
        title={cardTitle}
        text={cardText}
      />
      <DescriptionCard
        variant="secondary"
        style={hoverStyle}
        title={cardTitle}
        text={cardText}
      />
    </Cell>
  </Row>
);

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
        primaryLight: '#3ccf8a',
      },
      grayScale: {
        ...theme.colors.grayScale,
        gray1: '#7fa08f',
        gray2: '#2f5d47',
        gray3: '#16352a',
        gray4: '#0d2a20',
      },
    },
  };

  return (
    <Page>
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
    </Page>
  );
};
