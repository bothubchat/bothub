import React, { useRef } from 'react';
import path from 'path';
import postcss from 'postcss';
import { describe, test, expect, afterEach, beforeAll, vi } from 'vitest';
import { cleanup, fireEvent } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import {
  ServerStyleSheet,
  ThemeProvider as StyledThemeProvider,
} from 'styled-components';
import { customRender } from '@/ui/tests';
import { standardDark } from '@/ui/theme';
import { scaleValue } from '@/ui/styles/scale/static';
import { Gpt35Icon, LockCircleIcon } from '@/ui/icons';
import {
  SelectModal,
  SelectModalGeneralProps,
  SelectModalGroups,
  SelectModalPositionWrapper,
  SelectModalSearch,
  SelectModalStyled,
} from './index';
import type { SelectFieldPlacement, ValueType } from '../types';

const noop = () => {};

interface OpenModalProps extends SelectModalGeneralProps {
  isOpen?: boolean;
  value?: ValueType;
  multiple?: boolean;
  placement?: SelectFieldPlacement;
}

/** A SelectModal as SelectField renders it, open by default. */
const OpenModal: React.FC<OpenModalProps> = ({
  isOpen = true,
  value = null,
  multiple = false,
  placement = 'bottom-left',
  contentHeight,
  ...props
}) => {
  const selectModalRef = useRef<HTMLDivElement>(null);
  const isKeyboardOpen = useRef(false);

  return (
    <SelectModal
      isOpen={isOpen}
      x={0}
      y={0}
      width={259}
      placement={placement}
      selectModalRef={selectModalRef}
      isKeyboardOpen={isKeyboardOpen}
      value={value}
      multiple={multiple}
      contentHeight={contentHeight}
      handleClose={noop}
      setValue={noop}
      {...props}
    />
  );
};

const renderModal = (props: OpenModalProps) => {
  const result = customRender(
    <OpenModal
      disablePortal
      {...props}
    />,
  );
  const modal = result.container.firstElementChild as HTMLElement;
  const wrapper = modal.firstElementChild as HTMLElement;
  const groups = wrapper.firstElementChild!.firstElementChild as HTMLElement;

  return { ...result, modal, wrapper, groups };
};

const readRules = async (file: string): Promise<[string, string][]> => {
  // eslint-disable-next-line import/no-relative-packages
  const { compileScss } = await import('../../../../build/scss');
  const { css } = await compileScss(file, path.resolve(__dirname, '../../..'));
  const rules: [string, string][] = [];
  postcss.parse(css).walkRules((rule) => {
    rules.push([
      rule.selector.replace(/\s+/g, ' '),
      rule.nodes
        .map((node) =>
          node.type === 'decl'
            ? `${node.prop}:${node.value}${node.important ? ' !important' : ''}`
            : '',
        )
        .join(';'),
    ]);
  });
  return rules;
};

beforeAll(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}

      unobserve() {}

      disconnect() {}
    },
  );
});

describe('SelectModal classes', () => {
  afterEach(() => {
    cleanup();
  });

  test('the modal, its wrapper and its groups', () => {
    const { modal, wrapper, groups } = renderModal({ data: ['React'] });

    expect(modal.getAttribute('class')).toBe(
      'bh-select-field-select-modal bh-select-field-select-modal__portal-disabled-bottom',
    );
    expect(modal).toHaveStyle({ width: '259px' });
    expect(wrapper.getAttribute('class')).toBe(
      [
        'bh-select-field-select-modal__position-wrapper',
        'bh-select-field-select-modal__position-wrapper-full-width',
        'bh-select-field-select-modal__position-wrapper-bottom',
      ].join(' '),
    );
    expect(wrapper.getAttribute('style')).toBeNull();
    expect(wrapper.firstElementChild!.getAttribute('class')).toBe(
      'bh-select-field-select-modal__content',
    );
    expect(groups.getAttribute('class')).toBe(
      'bh-select-field-select-modal__groups bh-select-field-select-modal__groups-small',
    );
  });

  test('placement, portal, open state, blur and sizes are classes', () => {
    const cases: [OpenModalProps, string, string][] = [
      [{ placement: 'top-left' }, 'portal-disabled-top', 'top'],
      [{ placement: 'top-right' }, 'portal-disabled-top', 'top'],
      // bottom-right has always been placed above without a portal
      [{ placement: 'bottom-right' }, 'portal-disabled-top', 'bottom'],
      [{ placement: 'bottom-center' }, 'portal-disabled-bottom', 'bottom'],
    ];
    cases.forEach(([props, modalClass, wrapperClass]) => {
      const { modal, wrapper } = renderModal({ data: ['React'], ...props });

      expect(modal).toHaveClass(`bh-select-field-select-modal__${modalClass}`);
      expect(wrapper).toHaveClass(
        `bh-select-field-select-modal__position-wrapper-${wrapperClass}`,
      );
      cleanup();
    });

    const { container } = customRender(
      <OpenModal
        isOpen={false}
        blur
        size="large"
        data={['React']}
      />,
    );
    const modal = container.ownerDocument.querySelector(
      '.bh-select-field-select-modal',
    )!;

    expect(modal.getAttribute('class')).toBe(
      'bh-select-field-select-modal bh-select-field-select-modal__closed',
    );
    expect(modal.firstElementChild).toHaveClass(
      'bh-select-field-select-modal__position-wrapper-blur',
    );
    expect(
      modal.querySelector('.bh-select-field-select-modal__groups'),
    ).toHaveClass('bh-select-field-select-modal__groups-large');
  });

  test('modalWidth is a scaled custom property, compactWidth has no width', () => {
    const { wrapper } = renderModal({
      data: ['React'],
      modalWidth: '320px',
      contentHeight: 120,
    });

    expect(wrapper).toHaveClass(
      'bh-select-field-select-modal__position-wrapper-custom-width',
    );
    expect(wrapper).not.toHaveClass(
      'bh-select-field-select-modal__position-wrapper-full-width',
    );
    expect(wrapper).toHaveStyle({
      '--bothub-select-modal-width': scaleValue('width', '320px'),
      height: 'calc(var(--bothub-scale, 1) * 120px)',
    });
    cleanup();

    const compact = renderModal({
      data: ['React'],
      modalWidth: '320px',
      compactWidth: true,
    });
    expect(compact.wrapper.getAttribute('class')).toBe(
      [
        'bh-select-field-select-modal__position-wrapper',
        'bh-select-field-select-modal__position-wrapper-bottom',
      ].join(' '),
    );
    expect(compact.wrapper.getAttribute('style')).toBeNull();
  });

  test('the tabs, the search field and the after list', () => {
    const { groups } = renderModal({
      data: ['React'],
      after: ['After'],
      search: true,
      searchPlaceholder: 'Search',
      tabs: {
        tabs: [
          { id: 'a', label: 'A' },
          { id: 'b', label: 'B' },
        ],
      },
    });
    const [tabsContainer, search, , after] = Array.from(groups.children);

    expect(tabsContainer.getAttribute('class')).toBe(
      'bh-select-field-select-modal__tabs-container',
    );
    expect(tabsContainer.querySelectorAll('button[aria-pressed]')).toHaveLength(
      2,
    );
    expect(tabsContainer.querySelector('button[aria-pressed]')).toHaveClass(
      'bh-scrollable-tabs__secondary',
    );
    expect(search).toHaveClass(
      'bh-text-field',
      'bh-text-field__full-width',
      'bh-select-field-select-modal__search',
    );
    expect(search.querySelector('label')).toHaveClass(
      'bh-text-field__block-secondary',
    );
    expect(after.getAttribute('class')).toBe(
      'bh-select-field-select-modal__after',
    );
  });

  test('the scrollable group: max height by the size, shadows', () => {
    const groupOf = (props: OpenModalProps) => {
      const { groups } = renderModal({ data: ['React'], ...props });
      const group = groups.firstElementChild as HTMLElement;
      const content = group.children[1];
      cleanup();
      return { group, content };
    };

    const { group, content } = groupOf({});
    const [top, , bottom] = Array.from(group.children);

    expect(group.getAttribute('class')).toBe(
      'bh-select-field-select-modal-select-field-group',
    );
    expect(content.getAttribute('class')).toBe(
      [
        'bh-select-field-select-modal-select-field-group__content',
        'bh-select-field-select-modal-select-field-group__scrollbar',
        'bh-select-field-select-modal-select-field-group__max-height-small',
      ].join(' '),
    );
    expect(top.getAttribute('class')).toBe(
      [
        'bh-select-field-select-modal-select-field-group__shadow',
        'bh-select-field-select-modal-select-field-group__shadow-top',
        'bh-select-field-select-modal-select-field-group__shadow-hidden',
      ].join(' '),
    );
    expect(bottom).toHaveClass(
      'bh-select-field-select-modal-select-field-group__shadow-bottom',
    );
    expect(groupOf({ size: 'large' }).content).toHaveClass(
      'bh-select-field-select-modal-select-field-group__max-height-large',
    );
    expect(groupOf({ contentHeight: 'fit-content' }).content).toHaveClass(
      'bh-select-field-select-modal-select-field-group__follow-content-height',
    );
    expect(
      groupOf({ disableScrollbar: true }).content.getAttribute('class'),
    ).toBe('bh-select-field-select-modal-select-field-group__content');
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      renderToString(
        sheet.collectStyles(
          <StyledThemeProvider theme={standardDark}>
            <OpenModal
              disablePortal
              data={['React', { value: 'a', label: 'A', type: 'radio' }]}
              after={['After']}
              search
            />
          </StyledThemeProvider>,
        ),
      );
      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});

describe('SelectModal options', () => {
  afterEach(() => {
    cleanup();
  });

  const option = (container: HTMLElement, test: string) =>
    container.querySelector(`[data-test="${test}"]`) as HTMLElement;

  test('a string option: size, selected and selectedColor', () => {
    const { container } = renderModal({
      data: ['React', 'Vue'],
      value: 'Vue',
      size: 'md',
      selectedColor: '#7B61FF',
    });
    const list = option(container, 'React').parentElement!;

    expect(list.getAttribute('class')).toBe(
      'bh-select-field-select-modal-option-list bh-select-field-select-modal-option-list__md',
    );
    expect(option(container, 'React').getAttribute('class')).toBe(
      [
        'bh-select-field-select-modal-option-select-field-option',
        'bh-select-field-select-modal-option-select-field-option__md',
        'bh-select-field-select-modal-option-select-field-option__selectable',
      ].join(' '),
    );
    expect(option(container, 'React').getAttribute('style')).toBeNull();
    expect(option(container, 'Vue')).toHaveClass(
      'bh-select-field-select-modal-option-select-field-option__selected',
      'bh-select-field-select-modal-option-select-field-option__selected-custom',
    );
    expect(option(container, 'Vue')).toHaveStyle({
      '--bothub-select-field-option-selected-color': '#7B61FF',
    });

    const text = option(container, 'Vue').querySelector('.bh-typography')!;
    expect(text.parentElement!.getAttribute('class')).toBe(
      'bh-select-field-select-modal-option-select-field-option__side',
    );
    expect(text).toHaveClass(
      'bh-typography__button-sm',
      'bh-select-field-select-modal-option-select-field-option__text',
      'bh-select-field-select-modal-option-select-field-option__text-selected',
    );
  });

  test('a default option: disabled, hover colors, bold text and color', () => {
    const { container } = renderModal({
      size: 'large',
      value: { value: 'accent', color: standardDark.colors.accent.primary },
      data: [
        { value: 'disabled', label: 'Disabled', disabled: true },
        {
          value: 'gradient',
          label: 'Gradient',
          backgroundHoverColor: 'gradient',
        },
        { value: 'primary', label: 'Primary', backgroundHoverColor: 'primary' },
        { value: 'bold', label: 'Bold', bold: true, icon: <Gpt35Icon /> },
        {
          value: 'accent',
          label: 'Accent',
          color: standardDark.colors.accent.primary,
        },
      ],
    });
    const optionClass = (name: string) =>
      `bh-select-field-select-modal-option-select-field-option__${name}`;

    expect(option(container, 'Disabled')).toHaveClass(
      optionClass('large'),
      optionClass('disabled'),
    );
    expect(option(container, 'Gradient')).toHaveClass(optionClass('gradient'));
    expect(option(container, 'Primary')).toHaveClass(optionClass('primary'));
    expect(
      option(container, 'Bold').querySelector('.bh-typography'),
    ).toHaveClass(
      'bh-typography__body-m-semibold',
      optionClass('text'),
      optionClass('text-bold'),
    );

    // The accent color of a selected option is shown lighter
    const accent = option(container, 'Accent');
    expect(accent).toHaveClass(optionClass('selected'));
    expect(accent.querySelector(`.${optionClass('color')}`)).toHaveStyle({
      '--bothub-select-field-option-color':
        standardDark.colors.accent.primaryLight,
    });
    expect(accent.querySelector('.bh-typography')).toHaveClass(
      optionClass('color-text'),
      optionClass('color-text-selected'),
    );
  });

  test('radio, checkbox, divider, label and empty items', () => {
    const { container } = renderModal({
      size: 'md',
      data: [
        {
          id: 'r1',
          type: 'radio',
          label: 'Radio',
          selected: true,
          description: 'Description',
        },
        {
          id: 'r2',
          type: 'radio',
          label: 'Disabled radio',
          disabled: true,
          end: <LockCircleIcon />,
        },
        {
          id: 'c1',
          type: 'checkbox',
          label: 'Name',
          email: 'a@b.c',
          selected: true,
        },
        { type: 'divider' },
        { type: 'label', label: 'Group label' },
        { type: 'empty', label: 'Nothing' },
      ],
    });
    const listClass = (name: string) =>
      `bh-select-field-select-modal-option-list__${name}`;

    const radio = option(container, 'Radio');
    expect(radio.getAttribute('class')).toBe(
      `${listClass('radio')} ${listClass('radio-selected')}`,
    );
    expect(radio.firstElementChild!.tagName).toBe('LABEL');
    expect(radio.firstElementChild!.getAttribute('class')).toBe(
      listClass('radio-title-and-radio'),
    );
    expect(radio.querySelector(`.${listClass('radio-label')}`)).toHaveClass(
      'bh-typography__input-sm',
    );
    expect(radio.lastElementChild).toHaveClass('bh-typography__body-m-regular');
    expect(option(container, 'Disabled radio')).toHaveClass(
      listClass('radio-disabled'),
    );

    const checkbox = container.querySelector(`.${listClass('checkbox')}`)!;
    expect(checkbox.firstElementChild!.getAttribute('class')).toBe(
      listClass('checkbox-wrapper'),
    );
    expect(
      checkbox.querySelector(`.${listClass('checkbox-name')}`),
    ).toHaveClass('bh-typography__body-s-medium');
    expect(
      checkbox.querySelector(`.${listClass('checkbox-mail')}`),
    ).toHaveClass('bh-typography__body-s-regular');

    expect(container.querySelector(`.${listClass('divider')}`)).not.toBeNull();
    expect(
      container.querySelector(`.${listClass('option-label')}`),
    ).toHaveClass('bh-typography__body-m-medium');
    const empty = container.querySelector(`.${listClass('empty')}`)!;
    expect(empty).toHaveClass(listClass('empty-md'));
    expect(empty.querySelector(`.${listClass('empty-text')}`)).toHaveClass(
      'bh-typography__input-sm',
    );
  });

  test('collapse and checkbox group heads', () => {
    const { container } = renderModal({
      size: 'large',
      openedModel: 'open',
      data: [
        {
          id: 'open',
          type: 'collapse',
          label: 'Open',
          bold: true,
          data: ['A'],
        },
        {
          id: 'disabled',
          type: 'collapse',
          label: 'Disabled',
          disabled: true,
          data: ['B'],
        },
        {
          id: 'group',
          type: 'checkbox-group',
          label: 'Group',
          open: true,
          data: Array.from({ length: 6 }, (_, index) => ({
            id: index,
            type: 'checkbox' as const,
            email: `${index}@b.c`,
            selected: index < 2,
          })),
        },
      ],
    });
    const collapseClass = (name: string) =>
      `bh-select-field-select-modal-option-collapse__${name}`;
    const groupClass = (name: string) =>
      `bh-select-field-select-modal-option-checkbox-group__${name}`;

    const open = option(container, 'Open');
    const [head, body] = Array.from(open.children);
    expect(open.getAttribute('class')).toBe(
      `bh-select-field-select-modal-option-collapse ${collapseClass('large')}`,
    );
    expect(head.getAttribute('class')).toBe(
      [
        collapseClass('head'),
        collapseClass('head-large'),
        collapseClass('head-enabled'),
      ].join(' '),
    );
    expect(head.firstElementChild).toHaveClass(
      collapseClass('head-side'),
      collapseClass('side-large'),
    );
    expect(head.lastElementChild).toHaveClass(
      collapseClass('icon-side'),
      collapseClass('side-large'),
    );
    expect(head.querySelector('.bh-typography')).toHaveClass(
      'bh-typography__body-m-semibold',
      collapseClass('text-bold'),
    );
    expect(head.querySelector(`.${collapseClass('arrow')}`)).toHaveStyle({
      transform: 'rotateZ(180deg)',
    });
    expect(body.tagName).toBe('DIV');
    expect(body.getAttribute('class')).toBeNull();
    expect(option(container, 'Disabled').firstElementChild).toHaveClass(
      collapseClass('head-disabled'),
    );

    const groupHead = container.querySelector(`.${groupClass('head')}`)!;
    expect(groupHead).toHaveClass(groupClass('head-enabled'));
    expect(groupHead.parentElement!.getAttribute('class')).toBe(
      'bh-select-field-select-modal-option-checkbox-group',
    );
    expect(
      groupHead.querySelector(`.${groupClass('head-counter')}`)!.textContent,
    ).toBe('(2)');
    const showMore = container.querySelector(`.${groupClass('show-more')}`)!;
    expect(showMore).toHaveClass('bh-typography__body-xs-medium');
    fireEvent.click(showMore);
    expect(showMore.textContent).toBe('Скрыть ');
  });
});

describe('SelectModal legacy parts', () => {
  afterEach(() => {
    cleanup();
  });

  test('map their props to the classes', () => {
    const { container } = customRender(
      <>
        <SelectModalStyled
          $isOpen={false}
          $disablePortal
          $placement="top-left"
        />
        <SelectModalPositionWrapper
          $blur
          $placement="top-left"
          $width="300px"
          style={{ height: 10 }}
        />
        <SelectModalGroups $size="md" />
        <SelectModalSearch placeholder="Search" />
      </>,
    );
    const [modal, wrapper, groups, search] = Array.from(container.children);

    expect(modal).toHaveClass(
      'bh-select-field-select-modal',
      'bh-select-field-select-modal__portal-disabled-top',
      'bh-select-field-select-modal__closed',
    );
    expect(wrapper).toHaveClass(
      'bh-select-field-select-modal__position-wrapper-custom-width',
      'bh-select-field-select-modal__position-wrapper-blur',
      'bh-select-field-select-modal__position-wrapper-top',
    );
    expect(wrapper).toHaveStyle({
      '--bothub-select-modal-width': scaleValue('width', '300px'),
      height: '10px',
    });
    expect(groups).toHaveClass('bh-select-field-select-modal__groups-md');
    expect(search).toHaveClass(
      'bh-text-field__full-width',
      'bh-select-field-select-modal__search',
    );
    expect(String(SelectModalSearch)).toBe(
      '.bh-select-field-select-modal__search',
    );
  });
});

describe('SelectModal styles', () => {
  test('the modal is above the page and placed by CSS without a portal', async () => {
    const rules = await readRules(path.join(__dirname, 'styles.module.scss'));
    const get = (selector: string) =>
      rules.find(([ruleSelector]) => ruleSelector === selector)?.[1];

    expect(get('.bh-select-field-select-modal')).toContain(
      'z-index:8;min-width:',
    );
    expect(get('.bh-select-field-select-modal')).toContain('width:100%');
    expect(get('.bh-select-field-select-modal__portal-disabled-top')).toBe(
      'top:unset !important;left:0 !important;bottom:100% !important;right:unset !important',
    );
  });

  test('the states of an option win in the order of the former branches', async () => {
    const rules = await readRules(
      path.join(__dirname, 'option/select-field-option/styles.module.scss'),
    );
    const prefix = '.bh-select-field-select-modal-option-select-field-option';
    const order = [
      prefix,
      `${prefix}__small`,
      `${prefix}__large`,
      `${prefix}__disabled`,
      `${prefix}__gradient`,
      `${prefix}__primary`,
      `${prefix}__selected`,
      `${prefix}__selected-custom`,
      `${prefix}__selectable`,
    ].map((selector) => rules.findIndex(([s]) => s === selector));

    expect(order).not.toContain(-1);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(rules.find(([s]) => s === `${prefix}:active`)?.[1]).toContain(
      'background-color:var(--bothub-colors-accent-primary) !important',
    );
    expect(
      rules.find(
        ([s]) =>
          s ===
          `${prefix}:active ${prefix}__text, ${prefix}:active ${prefix}__color-text`,
      ),
    ).toBeDefined();
    expect(
      rules.find(
        ([s]) => s === `${prefix}__disabled > ${prefix}__side:first-child`,
      )?.[1],
    ).toBe('opacity:0.5');
  });
});
