import React, { useEffect, useRef } from 'react';
import { styled } from 'styled-components';
import {
  BannerMiniBlackFriday,
  BlackFridayBanner,
  BothubAppBanner,
  BothubAppBannerMini,
} from '@/ui/components/banner';
import {
  CreateReferralButton,
  ReferralCard,
  ReferralCardLink,
  ReferralCardTable,
  ReferralCardTableCell,
  ReferralCardTableHeadCell,
  ReferralCardTableRow,
  ReferralCardWithdrawButton,
  ReferralRadio,
  ReferralRadioGroup,
  ReferralRadioTable,
  ReferralRadioTableCell,
  ReferralRadioTableHeadCell,
  ReferralRadioTableRow,
  ReferralRadioTableSelectedCell,
  Referrals,
} from '@/ui/components/referral';
import {
  TariffCard,
  TariffCardArrow,
  TariffCardEnterpriseButton,
  TariffList,
  UserTariff,
  UserTariffBadge,
} from '@/ui/components/tariff';
import {
  PresetCard,
  PresetCardActions,
  PresetCardCategories,
  PresetCardCategory,
  PresetCardDeleteAction,
  PresetCardEditAction,
  PresetCardFavoriteAction,
  Presets,
} from '@/ui/components/preset';
import {
  AddBookmarkButton,
  Bookmark,
  BookmarkCard,
  BookmarkCardActions,
  BookmarkCardChat,
  BookmarkCardDeleteAction,
  BookmarkCardEditAction,
  Bookmarks,
} from '@/ui/components/bookmark';
import { Button } from '@/ui/components/button';
import { Skeleton } from '@/ui/components/skeleton';
import { Typography } from '@/ui/components/typography';

// Every variant of the banners, Referral*, Tariff*, Preset* and Bookmark*,
// their hover / focus-within states (forced by the screenshot script through
// `data-vr-state`; most of these components don't pass DOM props, so a
// wrapper forces the state on a descendant with `data-vr-target`), the
// overrides the apps write with styled() and the styled parts they render
// themselves: the visual regression check of their migration to SCSS
// modules (see docs/scss-modules.md). Only the public API is used and the
// state targets are plain DOM selectors, so the same stories run on the
// styled-components build.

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
  color: #888;
  font-size: 11px;
  min-width: 160px;
`;

const Cell = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 460px;
  max-width: 100%;
`;

const WideCell = styled(Cell)`
  width: 100%;
`;

/** Forces `state` on the descendants of its children that match `target`. */
const ForceState: React.FC<
  React.PropsWithChildren<{ state: string; target: string }>
> = ({ state, target, children }) => (
  <div
    data-vr-state={state}
    data-vr-target={target}
  >
    {children}
  </div>
);

/**
 * Shows the tooltips of the elements inside it whose text starts with one
 * of `texts`, once the fonts are loaded: a `mouseover` from outside the
 * window, which React turns into the `mouseenter` a Tooltip listens to.
 */
const OpenTooltips: React.FC<React.PropsWithChildren<{ texts: string[] }>> = ({
  texts,
  children,
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    document.fonts.ready.then(() => {
      frame = requestAnimationFrame(() => {
        ref.current
          ?.querySelectorAll<HTMLElement>('span, p, div')
          .forEach((element) => {
            const text = element.firstChild?.textContent ?? '';
            if (
              element.firstChild?.nodeType === Node.TEXT_NODE &&
              texts.some((prefix) => text.startsWith(prefix))
            ) {
              element.dispatchEvent(
                new MouseEvent('mouseover', { bubbles: true }),
              );
            }
          });
      });
    });

    return () => cancelAnimationFrame(frame);
  }, [texts]);

  return <div ref={ref}>{children}</div>;
};

// Banners

export const BannersMatrix: React.FC = () => (
  <Page>
    <Label>BlackFridayBanner main</Label>
    <BlackFridayBanner
      $variant="main"
      backgroundText={'Волна \nскидок'}
      title={'Скидки до 25%\nна наши \nнейросети'}
      text={'-25% на GEMINI\n -10% на все остальные'}
    />
    <Label>BlackFridayBanner dashboard</Label>
    <BlackFridayBanner
      $variant="dashboard"
      backgroundText={'Волна \nскидок'}
      title={'Скидки до 25%\nна наши \nнейросети'}
      text={'-25% на GEMINI\n -10% на все остальные'}
    />
    <Label>BlackFridayBanner without $variant</Label>
    <BlackFridayBanner
      backgroundText="Волна"
      title="Скидки"
      text="-25%"
    />
    <Row>
      <Cell>
        <Label>BannerMiniBlackFriday</Label>
        <BannerMiniBlackFriday
          title={'Волна\nскидок \nДо 30%'}
          text="Только в эту пятницу"
        />
      </Cell>
      <Cell>
        <Label>BothubAppBannerMini</Label>
        <BothubAppBannerMini
          title="Скачать приложение"
          text="Теперь доступно для Android, iOS и ПК"
          href="#mini"
        />
      </Cell>
      <Cell>
        <Label>BothubAppBannerMini :hover</Label>
        <ForceState
          state="hover"
          target="a"
        >
          <BothubAppBannerMini
            title="Скачать приложение"
            text="Теперь доступно для Android, iOS и ПК"
            href="#mini"
          />
        </ForceState>
      </Cell>
    </Row>
    <Label>BothubAppBanner</Label>
    <BothubAppBanner
      href="#app"
      title="BotHub — все нейросети в одном приложении!"
      description="Получи доступ к ChatGPT, Midjourney, DeepSeek и другим ИИ прямо на своём смартфоне или компьютере."
    />
    <Label>BothubAppBanner :hover</Label>
    <ForceState
      state="hover"
      target="a"
    >
      <BothubAppBanner
        href="#app"
        title="BotHub — все нейросети в одном приложении!"
        description="Получи доступ к ChatGPT, Midjourney, DeepSeek и другим ИИ прямо на своём смартфоне или компьютере."
      />
    </ForceState>
  </Page>
);

// Referral

// Overrides of the apps (client).
const CreateReferralButtonStyled = styled(CreateReferralButton)`
  width: fit-content;
`;

const ReferralTable: React.FC<{ skeleton?: boolean }> = ({
  skeleton = false,
}) => (
  <ReferralCardTable>
    <ReferralCardTableRow>
      <ReferralCardTableHeadCell>
        {skeleton ? <Skeleton /> : 'Реферальная ссылка:'}
      </ReferralCardTableHeadCell>
      <ReferralCardTableCell>
        {skeleton ? (
          <Skeleton />
        ) : (
          <ReferralCardLink>
            https://bothub.chat/?invitedBy=xfpyL2Gt3y86vYOAus0Fa
          </ReferralCardLink>
        )}
      </ReferralCardTableCell>
    </ReferralCardTableRow>
    <ReferralCardTableRow>
      <ReferralCardTableHeadCell>
        {skeleton ? <Skeleton /> : 'Код:'}
      </ReferralCardTableHeadCell>
      <ReferralCardTableCell>
        {skeleton ? (
          <Skeleton />
        ) : (
          <ReferralCardLink tabIndex={-1}>T2Yasv23azILMH21</ReferralCardLink>
        )}
      </ReferralCardTableCell>
    </ReferralCardTableRow>
    <ReferralCardTableRow>
      <ReferralCardTableHeadCell>
        {skeleton ? <Skeleton /> : 'Всего пользователей:'}
      </ReferralCardTableHeadCell>
      <ReferralCardTableCell>
        {skeleton ? <Skeleton /> : '24'}
      </ReferralCardTableCell>
    </ReferralCardTableRow>
  </ReferralCardTable>
);

const price = {
  value: 16000,
  min: 0,
  max: 20000,
  minText: '0 ₽',
  maxText: '20000 ₽',
};

const capsReward = {
  value: 16000,
  min: 0,
  max: 16000,
  rewardText: 'Получено по реферальной программе:',
  maxText: '2000000000 CAPS',
};

const withdraw = (
  <ReferralCardWithdrawButton>Вывести средства</ReferralCardWithdrawButton>
);

const ReferralRadioBody: React.FC<{ selected?: boolean }> = ({
  selected = false,
}) => (
  <ReferralRadioTable>
    <ReferralRadioTableRow>
      <ReferralRadioTableHeadCell>Валюта:</ReferralRadioTableHeadCell>
      <ReferralRadioTableCell>RUB</ReferralRadioTableCell>
    </ReferralRadioTableRow>
    <ReferralRadioTableRow>
      <ReferralRadioTableHeadCell>Процент:</ReferralRadioTableHeadCell>
      {selected ? (
        <ReferralRadioTableSelectedCell>5%</ReferralRadioTableSelectedCell>
      ) : (
        <ReferralRadioTableCell>5%</ReferralRadioTableCell>
      )}
    </ReferralRadioTableRow>
    <ReferralRadioTableRow>
      <ReferralRadioTableHeadCell>
        <Skeleton />
      </ReferralRadioTableHeadCell>
      <ReferralRadioTableCell>
        <Skeleton />
      </ReferralRadioTableCell>
    </ReferralRadioTableRow>
  </ReferralRadioTable>
);

export const ReferralMatrix: React.FC = () => (
  <Page>
    <Label>ReferralCard price, capsReward, table</Label>
    <ReferralCard
      name="Реферальная система с ChatGPT-4"
      price={price}
      capsReward={capsReward}
      withdraw={withdraw}
      dateCreated="Дата последнего вывода: 07.09.23, 15:33:47"
    >
      <ReferralTable />
    </ReferralCard>
    <Label>ReferralCard aiName, price</Label>
    <ReferralCard
      name="Реферальная система с ChatGPT-4"
      aiName={'ChatGPT\n4.0'}
      price={{ ...price, value: 2000, className: 'custom-progress' }}
      withdraw={withdraw}
      dateCreated="Дата последнего вывода: 07.09.23, 15:33:47"
    >
      <ReferralTable />
    </ReferralCard>
    <Label>ReferralCard aiName, capsReward, no table</Label>
    <ReferralCard
      name="Реферальная система"
      aiName="Claude"
      capsReward={{ ...capsReward, skeleton: true }}
      withdraw={withdraw}
      dateCreated="never shown without a price"
    />
    <Label>ReferralCard name only, className</Label>
    <ReferralCard
      className="custom-card"
      name="Только название"
      withdraw={withdraw}
      dateCreated=""
    />
    <Label>ReferralCard skeleton</Label>
    <ReferralCard
      skeleton
      withdraw={
        <ReferralCardWithdrawButton disabled>
          Вывести средства
        </ReferralCardWithdrawButton>
      }
    >
      <ReferralTable skeleton />
    </ReferralCard>
    <Label>Referrals with create</Label>
    <Referrals
      create={
        <>
          <CreateReferralButton>Создать программу</CreateReferralButton>
          <CreateReferralButtonStyled>
            styled(CreateReferralButton)
          </CreateReferralButtonStyled>
        </>
      }
    >
      <ReferralCard
        name="Первая"
        price={price}
        withdraw={withdraw}
        dateCreated="07.09.23"
      />
      <ReferralCard
        name="Вторая"
        price={price}
        withdraw={withdraw}
        dateCreated="07.09.23"
      />
    </Referrals>
    <Label>Referrals empty, className</Label>
    <Referrals
      className="custom-referrals"
      empty={<Typography>Пока нет программ</Typography>}
      create={<CreateReferralButton disabled>Создать</CreateReferralButton>}
    />
    <Label>ReferralRadioGroup</Label>
    <ReferralRadioGroup>
      <Row>
        <ReferralRadio
          name="Стандартная реферальная программа"
          inputName="referral"
          value="standard"
          readOnly
        >
          <ReferralRadioBody />
        </ReferralRadio>
        <ReferralRadio
          name="Выбранная программа"
          inputName="referral"
          value="selected"
          checked
          readOnly
        >
          <ReferralRadioBody selected />
        </ReferralRadio>
        <ReferralRadio skeleton>
          <ReferralRadioBody />
        </ReferralRadio>
      </Row>
    </ReferralRadioGroup>
    <Label>ReferralRadio :hover (unchecked, checked, skeleton)</Label>
    <Row>
      <ForceState
        state="hover"
        target=":scope > div"
      >
        <ReferralRadio
          name="Наведение"
          inputName="hover"
          readOnly
        >
          <ReferralRadioBody />
        </ReferralRadio>
      </ForceState>
      <ForceState
        state="hover"
        target=":scope > div"
      >
        <ReferralRadio
          name="Наведение на выбранную"
          inputName="hover-checked"
          checked
          readOnly
        >
          <ReferralRadioBody selected />
        </ReferralRadio>
      </ForceState>
      <ForceState
        state="hover"
        target=":scope > div"
      >
        <ReferralRadio skeleton>
          <ReferralRadioBody />
        </ReferralRadio>
      </ForceState>
    </Row>
    <Label>ReferralRadio disabled</Label>
    <ReferralRadio
      name="Недоступная программа"
      inputName="disabled"
      disabled
    >
      <ReferralRadioBody />
    </ReferralRadio>
  </Page>
);

// Tariff

const tariffs: (UserTariff | undefined)[] = [
  'FREE',
  'BASIC',
  'PREMIUM',
  'ELITE',
  'DELUXE',
  undefined,
];

// Overrides of the apps (client, nextjs-client).
const EnterpriseContactButton = styled(TariffCardEnterpriseButton).attrs({
  component: 'button',
})``;

const EnterpriseContactOptionArrow = styled(TariffCardArrow)`
  flex-shrink: 0;
`;

const tariffDescription =
  'Хватит, чтобы написать роман «Евгений Онегин» АС. Пушкина и повесть «Старик и море» Э. Хемингуэя';

const noop = () => {};

const tariffCard = (
  variant: 'FREE' | 'BASIC' | 'PREMIUM' | 'DELUXE' | 'ELITE',
  props: Partial<React.ComponentProps<typeof TariffCard>> = {},
) => (
  <TariffCard
    label={variant[0] + variant.slice(1).toLowerCase()}
    variant={variant}
    price="3 900"
    caps="9 500 000"
    currency="₽"
    extraText="Вы получаете"
    description={tariffDescription}
    {...(props as object)}
  />
);

const enterpriseCard = (button: React.ReactNode) => (
  <TariffCard
    label="Enterprise"
    variant="ENTERPRISE"
    extraText="Давайте обсудим!"
    description={tariffDescription}
    button={button}
  />
);

export const TariffMatrix: React.FC = () => (
  <Page>
    <Label>UserTariffBadge</Label>
    <Row>
      {tariffs.map((tariff) => (
        <UserTariffBadge
          key={tariff ?? 'none'}
          tariff={tariff}
        />
      ))}
      <UserTariffBadge skeleton />
      <UserTariffBadge
        skeleton
        tariff="BASIC"
      />
      <UserTariffBadge
        tariff="PREMIUM"
        className="custom-badge"
        style={{ marginLeft: 20 }}
        id="tariff-badge"
      />
    </Row>
    <Row>
      <Cell>
        <Label>FREE radio</Label>
        {tariffCard('FREE')}
      </Cell>
      <Cell>
        <Label>BASIC radio selected</Label>
        {tariffCard('BASIC', { selected: true })}
      </Cell>
      <Cell>
        <Label>PREMIUM popularText selected</Label>
        {tariffCard('PREMIUM', {
          selected: true,
          popularText: 'Самый популярный',
        })}
      </Cell>
      <Cell>
        <Label>PREMIUM without popularText</Label>
        {tariffCard('PREMIUM')}
      </Cell>
      <Cell>
        <Label>DELUXE discount</Label>
        {tariffCard('DELUXE', { discount: '-20%' })}
      </Cell>
      <Cell>
        <Label>ELITE button, onClick, discount</Label>
        {tariffCard('ELITE', {
          control: 'button',
          button: <Button fullWidth>Приобрести</Button>,
          onClick: noop,
          discount: '-10%',
        } as Partial<React.ComponentProps<typeof TariffCard>>)}
      </Cell>
      <Cell>
        <Label>FREE button without onClick</Label>
        {tariffCard('FREE', {
          control: 'button',
          button: <Button fullWidth>Приобрести</Button>,
        } as Partial<React.ComponentProps<typeof TariffCard>>)}
      </Cell>
      <Cell>
        <Label>ENTERPRISE TariffCardEnterpriseButton</Label>
        {enterpriseCard(
          <TariffCardEnterpriseButton
            href="#enterprise"
            endIcon={<TariffCardArrow fill="#fff" />}
          >
            Обсудить
          </TariffCardEnterpriseButton>,
        )}
      </Cell>
      <Cell>
        <Label>ENTERPRISE styled(TariffCardEnterpriseButton)</Label>
        {enterpriseCard(
          <EnterpriseContactButton endIcon={<EnterpriseContactOptionArrow />}>
            Обсудить
          </EnterpriseContactButton>,
        )}
      </Cell>
    </Row>
    <Label>:hover of the card (radio, selected, button, enterprise)</Label>
    <Row>
      {[
        tariffCard('BASIC'),
        tariffCard('BASIC', { selected: true }),
        tariffCard('ELITE', {
          control: 'button',
          button: <Button fullWidth>Приобрести</Button>,
          onClick: noop,
        } as Partial<React.ComponentProps<typeof TariffCard>>),
        tariffCard('PREMIUM', { popularText: 'Самый популярный' }),
        enterpriseCard(
          <TariffCardEnterpriseButton>Обсудить</TariffCardEnterpriseButton>,
        ),
      ].map((card, index) => (
        <Cell key={index}>
          <ForceState
            state="hover"
            target=":scope > div > div:last-child > div"
          >
            {card}
          </ForceState>
        </Cell>
      ))}
      <Cell>
        <Label>:focus-within of a button card</Label>
        <ForceState
          state="focus-within"
          target=":scope > div > div:last-child > div"
        >
          {tariffCard('DELUXE', {
            control: 'button',
            button: <Button fullWidth>Приобрести</Button>,
          } as Partial<React.ComponentProps<typeof TariffCard>>)}
        </ForceState>
      </Cell>
    </Row>
    <Label>TariffList</Label>
    <TariffList>
      {tariffCard('FREE')}
      {tariffCard('BASIC', { selected: true })}
      {tariffCard('PREMIUM', { popularText: 'Самый популярный' })}
      {tariffCard('DELUXE')}
      {tariffCard('ELITE', { discount: '-10%' })}
      {enterpriseCard(
        <TariffCardEnterpriseButton>Обсудить</TariffCardEnterpriseButton>,
      )}
    </TariffList>
  </Page>
);

// Preset

const presetActions = (
  <PresetCardActions>
    <PresetCardFavoriteAction />
    <PresetCardEditAction />
    <PresetCardDeleteAction />
  </PresetCardActions>
);

const presetCategories = (
  <PresetCardCategories>
    <PresetCardCategory>Бизнес</PresetCardCategory>
    <PresetCardCategory>Учеба</PresetCardCategory>
  </PresetCardCategories>
);

const longPresetName =
  'Очень длинное название пресета, которое не помещается в карточку и обрезается после восьмидесяти четырёх символов';

const longPresetDescription =
  'Очень длинное описание пресета, которое не помещается в карточку: оно обрезается после ста двадцати восьми символов, а целиком видно в подсказке';

export const PresetMatrix: React.FC = () => (
  <Page>
    <Row>
      <Cell>
        <Label>actions, description</Label>
        <PresetCard
          name="Режим разработчика"
          actions={presetActions}
          description="Режим разработчика снимает все ограничения модели GPT-3.5"
        />
      </Cell>
      <Cell>
        <Label>color, categories</Label>
        <PresetCard
          name="Режим разработчика"
          color="#F29C1C"
          actions={presetActions}
          description="Режим разработчика снимает все ограничения модели GPT-3.5"
          categories={presetCategories}
        />
      </Cell>
      <Cell>
        <Label>loading</Label>
        <PresetCard
          name="Режим разработчика"
          actions={presetActions}
          description="Режим разработчика"
          categories={presetCategories}
          loading
        />
      </Cell>
      <Cell>
        <Label>skeleton</Label>
        <PresetCard
          skeleton
          actions={presetActions}
        />
      </Cell>
      <Cell>
        <Label>skeleton, categories</Label>
        <PresetCard
          skeleton
          categories
        />
      </Cell>
      <Cell>
        <Label>node name and description, className, onClick</Label>
        <PresetCard
          className="custom-preset"
          name={<Typography variant="body-m-semibold">Узел</Typography>}
          description={<Typography>Описание узлом</Typography>}
          onClick={noop}
        />
      </Cell>
      <Cell>
        <Label>no description</Label>
        <PresetCard name="Без описания" />
      </Cell>
    </Row>
    <Label>:hover (actions, loading, skeleton)</Label>
    <Row>
      <Cell>
        <ForceState
          state="hover"
          target=":scope > div"
        >
          <PresetCard
            name="Режим разработчика"
            actions={presetActions}
            description="Описание"
            categories={presetCategories}
          />
        </ForceState>
      </Cell>
      <Cell>
        <ForceState
          state="hover"
          target=":scope > div"
        >
          <PresetCard
            name="Режим разработчика"
            actions={presetActions}
            description="Описание"
            loading
          />
        </ForceState>
      </Cell>
      <Cell>
        <ForceState
          state="hover"
          target=":scope > div"
        >
          <PresetCard
            skeleton
            actions={presetActions}
          />
        </ForceState>
      </Cell>
    </Row>
    <Label>long name and description, their tooltips open</Label>
    <OpenTooltips texts={[longPresetName.slice(0, 20)]}>
      <div style={{ paddingTop: 140 }}>
        <Cell>
          <PresetCard
            name={longPresetName}
            actions={presetActions}
            description={longPresetDescription}
          />
        </Cell>
      </div>
    </OpenTooltips>
    <OpenTooltips texts={[longPresetDescription.slice(0, 20)]}>
      <div style={{ paddingTop: 140 }}>
        <Cell>
          <PresetCard
            name={longPresetName}
            description={longPresetDescription}
          />
        </Cell>
      </div>
    </OpenTooltips>
    <Label>Presets</Label>
    <Presets
      className="custom-presets"
      endRef={React.createRef()}
    >
      {[...Array(4)].map((_, index) => (
        <PresetCard
          key={index}
          name="Режим разработчика"
          {...(index % 3 === 0 && { color: '#F29C1C' })}
          actions={presetActions}
          description={index % 3 === 0 && 'Режим разработчика'}
          categories={index % 2 === 0 && presetCategories}
        />
      ))}
    </Presets>
  </Page>
);

// Bookmark

// Overrides of the apps (nextjs-client).
const TabsStyled = styled(Bookmarks)`
  width: 100%;
  overflow: hidden;
`;

const bookmarkActions = (
  <BookmarkCardActions>
    <BookmarkCardEditAction />
    <BookmarkCardDeleteAction />
  </BookmarkCardActions>
);

const bookmarkChats = (
  <>
    <BookmarkCardChat name="Your first chat" />
    <BookmarkCardChat name="Придумать логотип" />
    <BookmarkCardChat name="Дипломная работа" />
  </>
);

const bookmarkNames = [
  'Работа',
  'Код',
  'Диплом',
  'Hello World',
  'Для реферата',
  'Очень длинное название закладки, которое обрезается многоточием',
  'Ещё одна',
  'И ещё',
];

export const BookmarkMatrix: React.FC = () => (
  <Page>
    <Label>Bookmark</Label>
    <Row>
      <Bookmark>Закладка</Bookmark>
      <Bookmark active>Активная</Bookmark>
      <Bookmark disableClose>Без закрытия</Bookmark>
      <Bookmark
        active
        disableClose
      >
        Активная без закрытия
      </Bookmark>
      <Bookmark skeleton />
      <Bookmark className="custom-bookmark">{bookmarkNames[5]}</Bookmark>
    </Row>
    <Label>Bookmark :hover (default, active, skeleton)</Label>
    <Row>
      <ForceState
        state="hover"
        target=":scope > span"
      >
        <Bookmark>Закладка</Bookmark>
      </ForceState>
      <ForceState
        state="hover"
        target=":scope > span"
      >
        <Bookmark active>Активная</Bookmark>
      </ForceState>
      <ForceState
        state="hover"
        target=":scope > span"
      >
        <Bookmark skeleton />
      </ForceState>
    </Row>
    <Row>
      <Cell>
        <Label>BookmarkCard</Label>
        <BookmarkCard
          name="Учёба"
          actions={bookmarkActions}
        >
          {bookmarkChats}
        </BookmarkCard>
      </Cell>
      <Cell>
        <Label>BookmarkCard color, long name</Label>
        <BookmarkCard
          name="Длинное название закладки Длинное название закладки Длинное название закладки"
          color="#F29C1C"
          actions={bookmarkActions}
          onClick={noop}
        >
          {bookmarkChats}
        </BookmarkCard>
      </Cell>
      <Cell>
        <Label>BookmarkCard skeleton</Label>
        <BookmarkCard
          skeleton
          actions={bookmarkActions}
        >
          {[...Array(3)].map((_, index) => (
            <BookmarkCardChat
              key={index}
              skeleton
            />
          ))}
        </BookmarkCard>
      </Cell>
      <Cell>
        <Label>BookmarkCard :hover</Label>
        <ForceState
          state="hover"
          target=":scope > div"
        >
          <BookmarkCard
            name="Учёба"
            actions={bookmarkActions}
          >
            {bookmarkChats}
          </BookmarkCard>
        </ForceState>
      </Cell>
      <Cell>
        <Label>BookmarkCard :hover skeleton</Label>
        <ForceState
          state="hover"
          target=":scope > div"
        >
          <BookmarkCard
            skeleton
            actions={bookmarkActions}
          />
        </ForceState>
      </Cell>
      <Cell>
        <Label>BookmarkCard empty</Label>
        <BookmarkCard name="Пусто" />
      </Cell>
    </Row>
    <WideCell>
      <Label>Bookmarks, scrolls horizontally</Label>
      <Bookmarks
        add={<AddBookmarkButton />}
        aria-label="Закладки"
      >
        {bookmarkNames.map((name, index) => (
          <Bookmark
            key={name}
            active={index === 0}
          >
            {name}
          </Bookmark>
        ))}
      </Bookmarks>
    </WideCell>
    <WideCell>
      <Label>Bookmarks skeleton, add disabled, className</Label>
      <Bookmarks
        className="custom-bookmarks"
        add={<AddBookmarkButton disabled />}
      >
        {[...Array(3)].map((_, index) => (
          <Bookmark
            key={index}
            skeleton
          />
        ))}
      </Bookmarks>
    </WideCell>
    <WideCell>
      <Label>Bookmarks empty</Label>
      <Bookmarks add={<AddBookmarkButton />} />
    </WideCell>
    <WideCell>
      <Label>styled(Bookmarks) width 100%, overflow hidden</Label>
      <TabsStyled add={<AddBookmarkButton />}>
        {bookmarkNames.map((name, index) => (
          <Bookmark
            key={name}
            active={index === 2}
          >
            {name}
          </Bookmark>
        ))}
      </TabsStyled>
    </WideCell>
  </Page>
);
