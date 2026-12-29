import React from 'react';
import path from 'path';
import postcss from 'postcss';
import { describe, test, expect, afterEach, vi } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import {
  css,
  ServerStyleSheet,
  styled,
  ThemeProvider,
} from 'styled-components';
import { customRender } from '@/ui/tests';
import { standardDark } from '@/ui/theme';
import {
  CreateReferralButton,
  ReferralCard,
  ReferralCardAI,
  ReferralCardAIName,
  ReferralCardBottom,
  ReferralCardContent,
  ReferralCardDateCreated,
  ReferralCardInfo,
  ReferralCardLink,
  ReferralCardMain,
  ReferralCardName,
  ReferralCardPrice,
  ReferralCardPriceProgress,
  ReferralCardPriceRange,
  ReferralCardPriceRangeText,
  ReferralCardStyled,
  ReferralCardTable,
  ReferralCardTableCell,
  ReferralCardTableHeadCell,
  ReferralCardTableRow,
  ReferralCardTop,
  ReferralCardWithdrawButton,
  ReferralList,
  ReferralRadio,
  ReferralRadioBody,
  ReferralRadioContent,
  ReferralRadioGroup,
  ReferralRadioHead,
  ReferralRadioName,
  ReferralRadioStyled,
  ReferralRadioTable,
  ReferralRadioTableCell,
  ReferralRadioTableHeadCell,
  ReferralRadioTableRow,
  ReferralRadioTableSelectedCell,
  Referrals,
  ReferralsButtons,
  ReferralsStyled,
} from '.';
import cardClasses from './card/styles.module.scss';
import linkClasses from './card/link/styles.module.scss';
import listClasses from './list/styles.module.scss';
import radioClasses from './radio/styles.module.scss';

afterEach(() => {
  cleanup();
});

/** The declarations of every rule of a compiled module, by media and selector. */
const readRules = async (
  module: string,
): Promise<Record<string, Record<string, string>>> => {
  const { compileScss } = await import('../../../build/scss');
  const { css: cssText } = await compileScss(
    path.join(__dirname, module),
    path.resolve(__dirname, '../..'),
  );
  const rules: Record<string, Record<string, string>> = {};
  postcss.parse(cssText).walkRules((rule) => {
    const parent = rule.parent as postcss.AtRule | postcss.Root;
    const selector = rule.selectors.join(', ');
    const key =
      parent.type === 'atrule'
        ? `@media ${parent.params} ${selector}`
        : selector;
    rule.walkDecls(({ prop, value }) => {
      rules[key] = { ...rules[key], [prop]: value };
    });
  });
  return rules;
};

/** The bh-* classes of an element and its descendants, in document order. */
const bhClasses = (root: Element) =>
  [root, ...Array.from(root.querySelectorAll('*'))].map((element) =>
    Array.from(element.classList)
      .filter((name) => name.startsWith('bh-'))
      .join(' '),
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
  rewardText: 'Получено:',
  maxText: '2000000000 CAPS',
};

describe('ReferralCard', () => {
  test('the classes are those of the SCSS modules', () => {
    expect(cardClasses.root).toBe('bh-referral-card');
    expect(cardClasses['table-head-cell']).toBe(
      'bh-referral-card__table-head-cell',
    );
    expect(linkClasses).toEqual({
      root: 'bh-referral-card-link',
      text: 'bh-referral-card-link__text',
      icon: 'bh-referral-card-link__icon',
    });
    expect(listClasses).toEqual({
      root: 'bh-referral-list',
      list: 'bh-referral-list__list',
      buttons: 'bh-referral-list__buttons',
      'create-button': 'bh-referral-list__create-button',
    });
    expect(radioClasses.root).toBe('bh-referral-radio');
  });

  test('renders its parts with classes', () => {
    const { container } = customRender(
      <ReferralCard
        className="custom"
        name="Программа"
        aiName="ChatGPT"
        price={price}
        capsReward={capsReward}
        withdraw={
          <ReferralCardWithdrawButton>Вывести</ReferralCardWithdrawButton>
        }
        dateCreated="07.09.23"
      >
        <span data-testid="child" />
      </ReferralCard>,
    );
    const root = container.firstElementChild!;

    expect(root.getAttribute('class')).toBe('bh-referral-card custom');
    expect(screen.getByText('ChatGPT')).toHaveClass(
      'bh-typography__body-xl-semibold',
      'bh-referral-card__ai-name',
    );
    expect(screen.getByText('ChatGPT').parentElement).toHaveClass(
      'bh-referral-card__ai',
    );
    expect(screen.getByText('Программа')).toHaveClass(
      'bh-typography__body-m-medium',
    );
    expect(screen.getByText('Программа').parentElement).toHaveClass(
      'bh-referral-card__info',
    );
    expect(root.querySelectorAll('.bh-referral-card__price')).toHaveLength(2);
    expect(root.querySelectorAll('.bh-progress')).toHaveLength(2);
    root.querySelectorAll('.bh-progress').forEach((progress) => {
      expect(progress).not.toHaveClass('bh-progress__limited-width');
    });
    expect(screen.getByText('0 ₽')).toHaveClass(
      'bh-typography__body-m-regular',
      'bh-referral-card__price-range-text',
    );
    expect(screen.getByText('Получено:')).toHaveClass(
      'bh-typography__body-s-regular',
      'bh-referral-card__reward-name',
    );
    expect(screen.getByTestId('child').parentElement).toHaveClass(
      'bh-referral-card__top',
    );
    expect(screen.getByText('07.09.23')).toHaveClass(
      'bh-referral-card__date-created',
    );
    expect(screen.getByText('07.09.23').parentElement).toHaveClass(
      'bh-referral-card__bottom',
    );
    expect(screen.getByText('Вывести').closest('button')).toHaveClass(
      'bh-button',
      'bh-referral-card__withdraw-button',
    );
  });

  test('without a price there is no bottom; a skeleton has skeletons', () => {
    const { container } = customRender(
      <>
        <ReferralCard
          name="Без цены"
          withdraw="withdraw"
          dateCreated="never"
        />
        <ReferralCard
          skeleton
          withdraw="withdraw"
        />
      </>,
    );
    const [noPrice, skeleton] = Array.from(container.children).slice(0, 2);

    expect(noPrice.querySelector('.bh-referral-card__bottom')).toBeNull();
    expect(noPrice).not.toHaveTextContent('never');
    expect(skeleton.querySelector('.bh-referral-card__ai')).toBeNull();
    expect(
      skeleton.querySelector('.bh-referral-card__bottom > .bh-skeleton'),
    ).not.toBeNull();
    expect(skeleton.querySelector('.bh-progress .bh-skeleton')).not.toBeNull();
    expect(
      skeleton.querySelectorAll(
        '.bh-referral-card__price-range-text > .bh-skeleton',
      ),
    ).toHaveLength(2);
  });

  test('the table of the apps: classes as selectors, head cells are cells', () => {
    customRender(
      <ReferralCardTable>
        <ReferralCardTableRow>
          <ReferralCardTableHeadCell>Код:</ReferralCardTableHeadCell>
          <ReferralCardTableCell>
            <ReferralCardLink>T2Yasv23azILMH21</ReferralCardLink>
          </ReferralCardTableCell>
        </ReferralCardTableRow>
      </ReferralCardTable>,
    );

    expect(screen.getByText('Код:')).toHaveClass(
      'bh-typography__body-m-medium',
      'bh-referral-card__table-cell',
      'bh-referral-card__table-head-cell',
    );
    expect(screen.getByText('Код:').parentElement).toHaveClass(
      'bh-referral-card__table-row',
    );
    expect(screen.getByText('Код:').parentElement!.parentElement).toHaveClass(
      'bh-referral-card__table',
    );
    expect(screen.getByText('T2Yasv23azILMH21')).toHaveClass(
      'bh-referral-card-link__text',
    );
    expect(
      css`
        ${ReferralCardTableCell}, ${ReferralCardTableHeadCell}, ${ReferralCardTable} ${ReferralCardTableRow} ${ReferralCardWithdrawButton} {
          color: red;
        }
      `.join(''),
    ).toContain(
      '.bh-referral-card__table-cell, .bh-referral-card__table-head-cell, .bh-referral-card__table .bh-referral-card__table-row .bh-referral-card__withdraw-button',
    );
  });

  test('the dashboard queries and the order of the cell rules', async () => {
    const rules = await readRules('card/styles.module.scss');

    expect(rules['@media (min-width: 1061px) .bh-referral-card']).toEqual({
      'max-width': expect.stringContaining('1328px'),
    });
    expect(
      rules[
        '@media (min-width: 601px) and (max-width: 1060px) .bh-referral-card__table-row'
      ],
    ).toEqual({ 'justify-content': 'space-between' });
    expect(
      rules['@media (max-width: 1060px) .bh-referral-card__table'],
    ).toEqual({
      'border-top': expect.stringContaining(
        'var(--bothub-colors-gray-scale-gray3)',
      ),
    });
    expect(
      rules['@media (max-width: 600px) .bh-referral-card__withdraw-button'],
    ).toEqual({ width: '100%' });
    const selectors = Object.keys(rules);
    expect(
      selectors.indexOf('.bh-referral-card__table-head-cell'),
    ).toBeGreaterThan(selectors.indexOf('.bh-referral-card__table-cell'));
  });

  test('the deprecated parts render the classes of the card', () => {
    const { container } = customRender(
      <ReferralCardStyled>
        <ReferralCardContent>
          <ReferralCardTop>
            <ReferralCardMain>
              <ReferralCardAI>
                <ReferralCardAIName>AI</ReferralCardAIName>
              </ReferralCardAI>
              <ReferralCardInfo>
                <ReferralCardName>Программа</ReferralCardName>
                <ReferralCardPrice>
                  <ReferralCardPriceProgress {...price} />
                  <ReferralCardPriceRange>
                    <ReferralCardPriceRangeText>
                      {price.minText}
                    </ReferralCardPriceRangeText>
                    <ReferralCardPriceRangeText>
                      {price.maxText}
                    </ReferralCardPriceRangeText>
                  </ReferralCardPriceRange>
                </ReferralCardPrice>
              </ReferralCardInfo>
            </ReferralCardMain>
          </ReferralCardTop>
          <ReferralCardBottom>
            <span>withdraw</span>
            <ReferralCardDateCreated>07.09.23</ReferralCardDateCreated>
          </ReferralCardBottom>
        </ReferralCardContent>
      </ReferralCardStyled>,
    );
    const own = customRender(
      <ReferralCard
        name="Программа"
        aiName="AI"
        price={price}
        withdraw={<span>withdraw</span>}
        dateCreated="07.09.23"
      />,
    );

    expect(bhClasses(container.firstElementChild!)).toEqual(
      bhClasses(own.container.firstElementChild!),
    );
  });

  test('renders no styled-components CSS of its own', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(
          <ThemeProvider theme={standardDark}>
            <Referrals create="create">
              <ReferralCard
                name="Программа"
                aiName="AI"
                price={price}
                capsReward={capsReward}
                withdraw="withdraw"
                dateCreated="07.09.23"
              />
              <ReferralCard
                skeleton
                withdraw="withdraw"
              />
            </Referrals>
            <ReferralCardLink>https://bothub.chat</ReferralCardLink>
            <ReferralRadio
              name="Программа"
              checked
              readOnly
            />
            <ReferralRadio skeleton />
          </ThemeProvider>,
        ),
      );

      expect(html).toContain('bh-referral-card__info');
      expect(html).toContain('bh-referral-radio__checked');
      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});

describe('ReferralCardLink', () => {
  test('renders the link classes, className after its own', () => {
    const { container } = customRender(
      <ReferralCardLink className="custom">
        https://bothub.chat
      </ReferralCardLink>,
    );
    const root = container.firstElementChild!;

    expect(root.getAttribute('class')).toBe('bh-referral-card-link custom');
    expect(root).toHaveAttribute('tabindex', '0');
    expect(screen.getByText('https://bothub.chat')).toHaveClass(
      'bh-typography__body-m-medium',
      'bh-referral-card-link__text',
    );
    expect(root.querySelector('svg')).toHaveClass(
      'bh-icon__size-18',
      'bh-referral-card-link__icon',
    );
  });
});

describe('Referrals', () => {
  test('renders the list or `empty`, and the buttons', () => {
    const { container } = customRender(
      <>
        <Referrals
          className="custom"
          create={<CreateReferralButton>Создать</CreateReferralButton>}
        >
          <span>card</span>
        </Referrals>
        <Referrals empty={<span>empty</span>} />
      </>,
    );
    const [withCards, empty] = Array.from(container.children).slice(0, 2);

    expect(withCards.getAttribute('class')).toBe('bh-referral-list custom');
    expect(withCards.children[0]).toHaveClass('bh-referral-list__list');
    expect(withCards.children[0]).toHaveTextContent('card');
    expect(withCards.children[1]).toHaveClass('bh-referral-list__buttons');
    expect(empty.querySelector('.bh-referral-list__list')).toBeNull();
    expect(empty.children[0]).toHaveTextContent('empty');
    expect(screen.getByText('Создать').closest('button')).toHaveClass(
      'bh-button__small',
      'bh-referral-list__create-button',
    );
  });

  test('styled(CreateReferralButton) of the client and the selector', () => {
    const CreateReferralButtonStyled = styled(CreateReferralButton)`
      width: fit-content;
    `;
    customRender(
      <CreateReferralButtonStyled size="md">
        Создать
      </CreateReferralButtonStyled>,
    );
    const button = screen.getByText('Создать').closest('button')!;

    // `size` is always small, as the attrs set it.
    expect(button).toHaveClass(
      'bh-button__small',
      'bh-referral-list__create-button',
    );
    // The class of the styled() wrapper.
    expect(
      Array.from(button.classList).some((name) => !name.startsWith('bh-')),
    ).toBe(true);
    expect(
      css`
        ${CreateReferralButton} {
          color: red;
        }
      `.join(''),
    ).toContain('.bh-referral-list__create-button {');
  });

  test('the deprecated parts render the classes of the list', () => {
    const { container } = customRender(
      <ReferralsStyled>
        <ReferralList>
          <span>card</span>
        </ReferralList>
        <ReferralsButtons />
      </ReferralsStyled>,
    );
    const own = customRender(
      <Referrals>
        <span>card</span>
      </Referrals>,
    );

    expect(bhClasses(container.firstElementChild!)).toEqual(
      bhClasses(own.container.firstElementChild!),
    );
  });
});

describe('ReferralRadio', () => {
  const getParts = (root: Element) => {
    const label = root.firstElementChild as HTMLElement;
    const [head, body] = Array.from(label.children) as HTMLElement[];

    return { root: root as HTMLElement, label, head, body };
  };

  test('checked, skeleton and the hover are classes', () => {
    const { container } = customRender(
      <>
        <ReferralRadio
          name="Не выбрана"
          inputName="referral"
          value="a"
          readOnly
        />
        <ReferralRadio
          name="Выбрана"
          inputName="referral"
          value="b"
          checked
          readOnly
        />
        <ReferralRadio skeleton />
      </>,
    );
    const [unchecked, checked, skeleton] = Array.from(container.children)
      .slice(0, 3)
      .map(getParts);

    expect(unchecked.root.getAttribute('class')).toBe(
      'bh-referral-radio bh-referral-radio__hoverable',
    );
    expect(unchecked.label.getAttribute('class')).toBe(
      'bh-referral-radio__content',
    );
    expect(checked.root.getAttribute('class')).toBe(
      'bh-referral-radio bh-referral-radio__checked',
    );
    expect(checked.label.getAttribute('class')).toBe(
      'bh-referral-radio__content bh-referral-radio__content-checked',
    );
    expect(skeleton.root.getAttribute('class')).toBe('bh-referral-radio');
    expect(skeleton.label.getAttribute('class')).toBe(
      'bh-referral-radio__content bh-referral-radio__content-skeleton',
    );
    expect(unchecked.head).toHaveClass('bh-referral-radio__head');
    expect(unchecked.body).toHaveClass('bh-referral-radio__body');
    expect(screen.getByText('Выбрана')).toHaveClass(
      'bh-typography__body-m-semibold',
    );
    expect(skeleton.head.querySelector('input')).toBeNull();
    expect(skeleton.head.querySelectorAll('.bh-skeleton')).toHaveLength(2);
  });

  test('the radio gets the input props, `inputName` as its name', () => {
    const onChange = vi.fn();
    const { container } = customRender(
      <ReferralRadio
        name="Программа"
        inputName="referral"
        value="standard"
        onChange={onChange}
      >
        <span data-testid="body" />
      </ReferralRadio>,
    );
    const input = container.querySelector('input')!;

    expect(input).toHaveAttribute('type', 'radio');
    expect(input).toHaveAttribute('name', 'referral');
    expect(input).toHaveAttribute('value', 'standard');
    expect(screen.getByTestId('body').parentElement).toHaveClass(
      'bh-referral-radio__body',
    );

    fireEvent.click(screen.getByText('Программа'));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  test('the table and group of the apps: classes as selectors', () => {
    customRender(
      <ReferralRadioGroup>
        <ReferralRadioTable>
          <ReferralRadioTableRow>
            <ReferralRadioTableHeadCell>Процент:</ReferralRadioTableHeadCell>
            <ReferralRadioTableSelectedCell>5%</ReferralRadioTableSelectedCell>
            <ReferralRadioTableCell>RUB</ReferralRadioTableCell>
          </ReferralRadioTableRow>
        </ReferralRadioTable>
      </ReferralRadioGroup>,
    );

    expect(screen.getByText('Процент:')).toHaveClass(
      'bh-typography__body-m-regular',
      'bh-referral-radio__table-head-cell',
    );
    expect(screen.getByText('5%')).toHaveClass(
      'bh-typography__body-m-semibold',
      'bh-referral-radio__table-cell',
      'bh-referral-radio__table-selected-cell',
    );
    expect(screen.getByText('RUB')).toHaveClass(
      'bh-referral-radio__table-cell',
    );
    expect(screen.getByText('RUB').parentElement).toHaveClass(
      'bh-referral-radio__table-row',
    );
    expect(
      screen.getByText('RUB').parentElement!.parentElement!.parentElement,
    ).toHaveClass('bh-referral-radio__group');
    expect(
      css`
        ${ReferralRadioGroup} ${ReferralRadioTable} ${ReferralRadioTableRow} ${ReferralRadioTableCell} ${ReferralRadioTableHeadCell} ${ReferralRadioTableSelectedCell} {
          color: red;
        }
      `.join(''),
    ).toContain(
      '.bh-referral-radio__group .bh-referral-radio__table .bh-referral-radio__table-row .bh-referral-radio__table-cell .bh-referral-radio__table-head-cell .bh-referral-radio__table-selected-cell',
    );
  });

  test('the deprecated parts render the classes of the radio', () => {
    const { container } = customRender(
      <ReferralRadioStyled
        $checked
        $skeleton={false}
      >
        <ReferralRadioContent
          $checked
          $skeleton={false}
        >
          <ReferralRadioHead>
            <ReferralRadioName>Программа</ReferralRadioName>
          </ReferralRadioHead>
          <ReferralRadioBody />
        </ReferralRadioContent>
      </ReferralRadioStyled>,
    );
    const parts = getParts(container.firstElementChild!);

    expect(parts.root.getAttribute('class')).toContain(
      'bh-referral-radio bh-referral-radio__checked',
    );
    expect(parts.label).toHaveClass(
      'bh-referral-radio__content',
      'bh-referral-radio__content-checked',
    );
    expect(parts.head).toHaveClass('bh-referral-radio__head');
    expect(parts.body).toHaveClass('bh-referral-radio__body');
    expect(screen.getByText('Программа')).toHaveClass(
      'bh-typography__body-m-semibold',
    );
  });

  test('the hover of an unchecked radio colors the border', async () => {
    const rules = await readRules('radio/styles.module.scss');

    expect(rules['.bh-referral-radio__hoverable:hover']).toEqual({
      'border-color': 'var(--bothub-colors-accent-primary)',
    });
    expect(rules['.bh-referral-radio__checked']).toEqual({
      'border-color': 'var(--bothub-colors-accent-primary)',
    });
  });
});
