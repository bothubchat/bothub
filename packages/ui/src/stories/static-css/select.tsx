import React, { useEffect, useRef } from 'react';
import { styled } from 'styled-components';
import { Globals } from '@react-spring/web';
import {
  SelectField,
  SelectFieldArrow,
  SelectFieldClearButton,
  SelectFieldColorValueText,
  SelectFieldConsumer,
  SelectFieldData,
  SelectFieldErrorText,
  SelectFieldInput,
  SelectFieldInputLeftSide,
  SelectFieldInputNative,
  SelectFieldInputSide,
  SelectFieldLabel,
  SelectFieldLoader,
  SelectFieldPlaceholder,
  SelectFieldPlacement,
  SelectFieldProps,
  SelectFieldSearchIcon,
  SelectFieldSearchSimpleIcon,
  SelectFieldSkeleton,
  SelectFieldStyled,
  SelectFieldValue,
  SelectFieldValueColor,
  SelectFieldValueList,
  SelectFieldValueListItem,
  SelectFieldValues,
  SelectFieldValueText,
  SelectModal,
  SelectModalAfter,
  SelectModalContent,
  SelectModalGeneralProps,
  SelectModalGroups,
  SelectModalPositionWrapper,
  SelectModalSearch,
  SelectModalStyled,
  SelectModalTabs,
  SelectModalTabsContainer,
  ValueType,
} from '@/ui/components/select-field';
import { LangSwitcher, LangSwitcherProps } from '@/ui/components/lang-switcher';
import {
  BadgeSelectDropdown,
  BadgeSelectDropdownProps,
  BadgeSelectDropdownSpanStyled,
  BadgeSelectDropdownTogglerArrow,
  BadgeSelectDropdownTrigger,
} from '@/ui/components/badge-select-dropdown';
import { Button } from '@/ui/components/button';
import { Tooltip } from '@/ui/components/tooltip';
import { Typography } from '@/ui/components/typography';
import { Theme, ThemeProvider, themeVar, useTheme } from '@/ui/theme';
import {
  ClaudeIcon,
  CodeGenerationIcon,
  DallEIcon,
  FlagKZIcon,
  FlagRUIcon,
  Gpt35Icon,
  ImageGenerationIcon,
  LanguageIcon,
  LightningIcon,
  LockCircleIcon,
  MjWhiteIcon,
  Plus2Icon,
  PublicIcon,
  SearchSimpleIcon,
  SortAlphabetAscendingIcon,
  SortAlphabetDescendingIcon,
  SortAscendingIcon,
  SortDescendingIcon,
  StarIcon,
  TextGenerationIcon,
} from '@/ui/icons';

// Every variant of SelectField (closed, and open: the option list in every
// variant of its stories), LangSwitcher and BadgeSelectDropdown, their legacy
// styled parts, the overrides the apps write with styled(), forced
// interactive states (`data-vr-state`, see scripts/visual/shoot.mjs) and a
// nested theme: the visual regression check of their migration to SCSS
// modules (see docs/scss-modules.md).
//
// Open lists are rendered two ways. `OpenModal` renders the SelectModal of a
// select directly, open and without a portal, so it's placed by CSS only and
// stays open when the window is resized (the `--scrollbars` run): every list
// variant is shot like this. `Opened` clicks a real trigger once the fonts
// are loaded (the layout is final then, so the modal is placed the same way
// in every build), for the open trigger and the modal in the portal.

// The open animation of LangSwitcher (react-spring) ends at once, so that
// the screenshots of two builds show the same frame. Only the stories of
// this matrix load this module.
Globals.assign({ skipAnimation: true });

// The selects opened by a click close when the window is resized, and a
// full-page screenshot resizes it (as does the `--scrollbars` run): the
// resize events don't reach them on the pages of this matrix. Registered
// before any component listens, so it runs first and stops the others.
if (typeof window !== 'undefined') {
  window.addEventListener(
    'resize',
    (event) => event.stopImmediatePropagation(),
    true,
  );
}

const PageRoot = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
  width: 100%;
  box-sizing: border-box;
`;

/**
 * A page of the matrix. Stops the SMIL animations (the spinner of a loading
 * select) of its children at the same moment, so that screenshots of two
 * builds can be compared. CSS animations are stopped by the screenshot
 * script.
 */
const Page: React.FC<React.PropsWithChildren> = ({ children }) => {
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
    document.fonts.ready.then(() =>
      requestAnimationFrame(() => requestAnimationFrame(pause)),
    );

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('load', pause);
    };
  }, []);

  return <PageRoot ref={ref}>{children}</PageRoot>;
};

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

const Frame = styled.div`
  width: 300px;
  border: 1px dashed #555;
`;

/** A wrapper for the forced states, for parts the props don't reach. */
const State = styled.div`
  display: inline-flex;
  flex-direction: column;
`;

const Cell = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 280px;
`;

/** The anchor of an open SelectModal without a portal: it hangs below. */
const Anchor = styled.div`
  position: relative;
  width: 259px;
  height: 0;
`;

const strings = [
  'React',
  'Vue',
  'Svelte',
  'Node.js',
  'Yarn',
  'Storybook',
  'styled-components',
  'framer motion',
  'Vite',
  'Bothub',
  'ChatGPT',
  'Midjourney',
  'o3-mini',
];

const iconData: SelectFieldData = [
  { icon: <Gpt35Icon />, value: 'gpt', label: 'ChatGPT' },
  { icon: <DallEIcon />, value: 'dall-e', label: 'DALL-E' },
  {
    icon: <MjWhiteIcon />,
    value: 'mj',
    label: 'Midjourney',
    end: <StarIcon />,
  },
  {
    icon: <ClaudeIcon />,
    value: 'claude',
    label: 'Claude 2',
    end: <LockCircleIcon />,
    tooltip: { placement: 'top-right', label: 'Not in your plan' },
    disabled: true,
  },
  {
    value: 'long',
    label:
      'A very long label of an option, longer than sixty four characters: it is cut',
  },
  { value: 'value-only' },
  {
    value: 'node',
    label: <Typography variant="body-s-medium">Node</Typography>,
  },
];

const planData: SelectFieldData = [
  {
    icon: <PublicIcon />,
    value: 'public',
    label: 'Public',
    backgroundHoverColor: 'primary',
  },
  {
    icon: <StarIcon />,
    value: 'premium',
    label: 'Premium',
    backgroundHoverColor: 'primary',
  },
  {
    icon: <LightningIcon />,
    value: 'elite',
    label: 'Elite',
    backgroundHoverColor: 'gradient',
  },
];

const sortData: SelectFieldData = [
  { label: 'По цене', type: 'label' },
  { icon: <SortDescendingIcon />, value: 'asc', label: 'По возрастанию' },
  { icon: <SortAscendingIcon />, value: 'desc', label: 'По убыванию' },
  { type: 'divider' },
  { label: 'По алфавиту', type: 'label' },
  { icon: <SortAlphabetAscendingIcon />, value: 'az' },
  { icon: <SortAlphabetDescendingIcon />, value: 'za' },
];

const presetItems = (prefix: string): SelectFieldData => [
  { id: `${prefix}-1`, value: `${prefix}-1`, label: 'Копирайтер' },
  { id: `${prefix}-2`, value: `${prefix}-2`, label: 'Маркетолог' },
  { id: `${prefix}-3`, value: `${prefix}-3`, label: 'Переводчик' },
  {
    id: `${prefix}-4`,
    value: `${prefix}-4`,
    label:
      'Большой пресет Большой пресет Большой пресет Большой пресет Большой пресет',
  },
];

const presetData: SelectFieldData = [
  {
    id: 'favorite',
    type: 'collapse',
    icon: <StarIcon fill="#F29C1C" />,
    label: 'Избранные',
    data: presetItems('favorite'),
  },
  {
    id: 'mine',
    type: 'collapse',
    icon: <StarIcon fill="#F29C1C" />,
    label: 'Мои',
    data: presetItems('mine'),
  },
  {
    id: 'public',
    type: 'collapse',
    icon: <PublicIcon fill="#4785FF" />,
    label: 'Публичные',
    open: true,
    disabled: true,
    end: <LockCircleIcon />,
    data: [{ type: 'empty', label: 'Здесь пока пусто' }],
  },
];

const boldData: SelectFieldData = [
  {
    id: 'models',
    type: 'collapse',
    label: 'Модели',
    bold: true,
    data: [
      { value: 'gpt-4o', label: 'gpt-4o', noSelect: true },
      { value: 'o1', label: 'o1', noSelect: true },
    ],
  },
  { icon: <Gpt35Icon />, value: 'gpt', label: 'ChatGPT' },
  { icon: <DallEIcon />, value: 'dall-e', label: 'DALL-E', bold: true },
  {
    bold: true,
    icon: <Plus2Icon d="fill" />,
    value: 'add',
    label: 'Добавить',
    noSelect: true,
  },
];

const radioData: SelectFieldData = [
  {
    id: 'mini',
    type: 'radio',
    icon: <Gpt35Icon />,
    label: 'GPT-4o mini',
    description: 'Уменьшенная и более дешевая версия модели',
    radioName: 'models',
    selected: true,
  },
  {
    id: 'gpt-4o',
    type: 'radio',
    label: 'GPT-4o',
    description: 'Модель c высоким уровнем креативности',
    radioName: 'models',
  },
  {
    id: 'tooltip',
    type: 'radio',
    icon: <Gpt35Icon />,
    label: 'With a tooltip',
    tooltip: { label: 'Tooltip' },
    best_model: true,
    description: 'Хорошо справляется с кодом',
    radioName: 'models',
  },
  {
    id: 'disabled',
    type: 'radio',
    label: 'Disabled',
    disabled: true,
    end: <LockCircleIcon />,
    radioName: 'models',
  },
  {
    id: 'disabled-tooltip',
    type: 'radio',
    icon: <ClaudeIcon />,
    label: 'Disabled with a tooltip',
    tooltip: { label: 'Tooltip' },
    disabled: true,
    end: <LockCircleIcon />,
    radioName: 'models',
  },
  {
    id: 'node',
    type: 'radio',
    label: <Typography variant="body-s-medium">Label node</Typography>,
    radioName: 'models',
  },
];

const checkboxItems = (prefix: string, selected: number[]): SelectFieldData =>
  [
    'mashavolk@gmail.com',
    'fishingqueen@gmail.com',
    'iloveminecraft69@gmail.com',
    'maxbizzarekaban9000@gmail.com',
    'a@b.c',
    'd@e.f',
    'g@h.i',
  ].map((email, index) => ({
    id: `${prefix}-${index}`,
    type: 'checkbox',
    email,
    ...(index % 2 === 0 && { label: `Name ${index}` }),
    selected: selected.includes(index),
  }));

const checkboxData: SelectFieldData = [
  {
    id: 'masha',
    type: 'checkbox',
    icon: <Gpt35Icon />,
    label: 'Маша',
    email: 'mashavolk@gmail.com',
    selected: true,
  },
  {
    id: 'fishing',
    type: 'checkbox',
    email: 'fishingqueen@gmail.com',
    selected: false,
  },
  {
    id: 'long',
    type: 'checkbox',
    label: 'A very long name that the max width of the name cuts',
    email: 'long@gmail.com',
    selected: false,
  },
];

const checkboxGroupData: SelectFieldData = [
  {
    id: 'openai',
    type: 'checkbox-group',
    icon: <Gpt35Icon />,
    label: 'OpenAI',
    open: true,
    selected: false,
    data: checkboxItems('openai', [1, 2]),
  },
  {
    id: 'all',
    type: 'checkbox-group',
    label: 'All selected',
    open: true,
    selected: true,
    data: checkboxItems('all', [0, 1, 2, 3, 4, 5, 6]).slice(0, 2),
  },
  {
    id: 'disabled',
    type: 'checkbox-group',
    label: 'Disabled',
    disabled: true,
    end: <LockCircleIcon />,
    data: checkboxItems('disabled', []),
  },
  {
    id: 'closed',
    type: 'checkbox-group',
    label: 'Closed',
    data: checkboxItems('closed', [0]),
  },
];

const sizeData: SelectFieldData = [
  {
    id: 'gpt',
    type: 'collapse',
    icon: <Gpt35Icon />,
    label: 'GPT',
    data: ['gpt-4o', 'gpt-4o-mini', 'o1-mini'],
  },
  { icon: <MjWhiteIcon />, value: 'mj', label: 'Midjourney' },
  { icon: <DallEIcon />, value: 'dall-e', label: 'DALL-E', end: <StarIcon /> },
  'React',
  'Vue',
];

const tabs: SelectModalGeneralProps['tabs'] = {
  tabs: [
    { id: 'text', label: 'Текст', icon: <TextGenerationIcon /> },
    { id: 'image', label: 'Изображения', icon: <ImageGenerationIcon /> },
    { id: 'code', label: 'Код', icon: <CodeGenerationIcon /> },
  ],
  defaultTabId: 'code',
};

const afterData: SelectFieldData = [
  { type: 'divider' },
  { value: 'add', icon: <Plus2Icon />, label: 'Добавить быстрое действие' },
];

const noop = () => {};

// SelectField, closed.

const fieldCases: [string, SelectFieldProps][] = [
  ['placeholder', { placeholder: 'Placeholder' }],
  ['label', { label: 'Label', placeholder: 'Placeholder' }],
  ['string value', { label: 'Label', value: 'React' }],
  ['object value', { value: { value: 'gpt', label: 'ChatGPT' } }],
  [
    'icon value',
    { value: { icon: <Gpt35Icon />, value: 'gpt', label: 'ChatGPT' } },
  ],
  ['color value', { value: { color: 'red', value: 'Red' } }],
  ['value only', { value: { value: 'value-only' } }],
  [
    'long value',
    {
      value: {
        value: 'long',
        label:
          'A very long label that does not fit into the field, so it is cut',
      },
    },
  ],
  ['clearable', { clearable: true, value: 'React' }],
  [
    'multiple',
    {
      multiple: true,
      value: ['React', { value: 'vue', label: 'Vue' }, { value: 'Svelte' }],
    },
  ],
  ['multiple empty', { multiple: true, value: [], placeholder: 'Placeholder' }],
  ['loading', { loading: true, placeholder: 'Placeholder' }],
  ['loading value', { loading: true, clearable: true, value: 'React' }],
  ['input', { enableInput: true, placeholder: 'Type here' }],
  ['input value', { enableInput: true, value: 'React' }],
  ['input loading', { enableInput: true, loading: true, placeholder: 'Type' }],
  [
    'search',
    { enableInput: true, inputType: 'search', placeholder: 'Поиск пресета' },
  ],
  [
    'search value',
    { enableInput: true, inputType: 'search', inputValue: 'Query' },
  ],
  [
    'search simple icon',
    {
      enableInput: true,
      inputType: 'search',
      searchSampleIcon: true,
      placeholder: 'Search',
    },
  ],
  [
    'search loading',
    {
      enableInput: true,
      inputType: 'search',
      inputValue: 'Query',
      loading: true,
    },
  ],
  [
    'help label',
    {
      label: (
        <SelectFieldLabel>
          Label
          <Tooltip label="Help">
            <Button variant="help" />
          </Tooltip>
        </SelectFieldLabel>
      ),
      placeholder: 'Placeholder',
    },
  ],
  ['label node', { label: <span>Label node</span>, value: 'React' }],
  ['error', { label: 'Label', placeholder: 'Placeholder', error: 'Error' }],
  ['error value', { clearable: true, value: 'React', error: 'Error message' }],
  ['disabled', { label: 'Label', placeholder: 'Placeholder', disabled: true }],
  ['disabled value', { clearable: true, value: 'React', disabled: true }],
  [
    'disabled input',
    { enableInput: true, placeholder: 'Type here', disabled: true },
  ],
  [
    'disabled multiple',
    { multiple: true, value: ['React', 'Vue'], disabled: true },
  ],
  ['disabled error', { value: 'React', disabled: true, error: 'Error' }],
  ['skeleton', { label: 'Label', skeleton: true }],
  ['skeleton no label', { skeleton: true }],
  ['skeleton blur', { skeleton: true, blur: true }],
  ['blur', { blur: true, value: 'React' }],
  ['blur placeholder', { blur: true, placeholder: 'Placeholder' }],
];

// The states forced on a field: every element of it, so that the trigger,
// its clear button and its native input all get them.
const fieldStates = [
  'hover',
  'active',
  'focus focus-visible focus-within',
] as const;

const stateCases: [string, SelectFieldProps][] = [
  ['placeholder', { placeholder: 'Placeholder' }],
  ['clearable', { clearable: true, value: 'React' }],
  ['error', { clearable: true, value: 'React', error: 'Error' }],
  ['disabled', { clearable: true, value: 'React', disabled: true }],
  ['input', { enableInput: true, placeholder: 'Type here' }],
  ['search', { enableInput: true, inputType: 'search', inputValue: 'Query' }],
  ['multiple', { multiple: true, value: ['React', 'Vue'] }],
  ['skeleton', { skeleton: true }],
  ['loading', { loading: true, value: 'React' }],
  ['blur', { blur: true, value: 'React' }],
];

// client: features/model/select-function, preset-cards, message/empty.
const AppSelect = styled(SelectField).attrs({ blur: true })`
  width: auto;
  ${SelectFieldInput} {
    min-width: 147px;
    padding: 11px 16px;

    @media (max-width: ${({ theme }) => theme.mobile.maxWidth}) {
      max-width: 190px;
    }
  }
`;

// nextjs-client: model-select, without switching the model.
const AppModelSelect = styled(SelectField)`
  width: auto;
  pointer-events: none;

  ${SelectFieldInput} {
    min-width: 163px;
    padding: 11px 16px;

    div:nth-child(2) {
      display: none;
    }
  }
`;

// LangSwitcherInput
const GrayInputSelect = styled(SelectField)`
  min-width: 160px;
  & > *:first-child {
    background: ${({ theme }) => themeVar(theme, 'colors.grayScale.gray7')};
  }
`;

// admin: a label with an important mark.
const ImportantLabel = styled(SelectFieldLabel)`
  color: #d32f2f;
`;

const InputSelector = styled.div`
  ${SelectFieldInput} {
    border-color: #d32f2f;
  }
`;

export const SelectFieldMatrix: React.FC = () => (
  <Page>
    <Row>
      <Label>SelectField</Label>
      {fieldCases.map(([name, props]) => (
        <SelectField
          key={name}
          data={strings}
          {...props}
        />
      ))}
    </Row>
    <Row>
      <Label>fullWidth</Label>
      <Frame>
        <SelectField
          fullWidth
          label="Label"
          value="React"
          data={strings}
        />
      </Frame>
      <Frame>
        <SelectField
          fullWidth
          multiple
          value={strings.slice(0, 7)}
          data={strings}
        />
      </Frame>
      <Frame>
        <SelectField
          fullWidth
          skeleton
          label="Label"
        />
      </Frame>
    </Row>
    {fieldStates.map((state) => (
      <Row key={state}>
        <Label>:{state}</Label>
        {stateCases.map(([name, props]) => (
          <State
            key={name}
            data-vr-state={state}
            data-vr-target="*"
          >
            <SelectField
              data={strings}
              {...props}
            />
          </State>
        ))}
      </Row>
    ))}
    <Row>
      <Label>children trigger</Label>
      <SelectField data={strings}>
        <SelectFieldConsumer>
          {({ selectRef, handleSelectClick }) => (
            <Button
              ref={selectRef as React.RefObject<HTMLButtonElement>}
              onClick={handleSelectClick}
            >
              <LightningIcon />
            </Button>
          )}
        </SelectFieldConsumer>
      </SelectField>
      <SelectField
        label="Label"
        error="Error with children"
      >
        <Typography>Custom child</Typography>
      </SelectField>
    </Row>
    <Row>
      <Label>styled(SelectField)</Label>
      <AppSelect
        data={strings}
        value="React"
      />
      <AppModelSelect
        data={strings}
        value="React"
        loading
      />
      <GrayInputSelect
        data={strings}
        value="Русский"
      />
      <SelectField
        className="custom"
        label="className"
        value="React"
        data={strings}
      />
      <InputSelector>
        <SelectField
          label="SelectFieldInput selector"
          value="React"
          data={strings}
        />
      </InputSelector>
      <SelectField
        label={<ImportantLabel>styled(SelectFieldLabel)</ImportantLabel>}
        value="React"
        data={strings}
      />
    </Row>
  </Page>
);

// SelectField's legacy styled parts.

const inputStates = [
  {},
  { $open: true },
  { $error: true },
  { $open: true, $error: true },
  { $disabled: true },
  { $skeleton: true },
  { $blur: true },
  { $loading: true },
  { $multiple: true },
  { $disabled: true, $loading: true },
] as const;

export const SelectFieldPartsMatrix: React.FC = () => (
  <Page>
    <Row>
      <Label>SelectFieldInput</Label>
      {inputStates.map((props, index) => (
        <Frame key={index}>
          <SelectFieldInput
            $open={false}
            $error={false}
            $disabled={false}
            $skeleton={false}
            $blur={false}
            $loading={false}
            $multiple={false}
            {...props}
          >
            <SelectFieldInputLeftSide>
              <SelectFieldSearchIcon $focus={index % 2 === 1} />
              <SelectFieldPlaceholder $open={'$open' in props}>
                {Object.keys(props).join(' ') || 'default'}
              </SelectFieldPlaceholder>
            </SelectFieldInputLeftSide>
            <SelectFieldInputSide>
              <SelectFieldClearButton />
              {'$loading' in props && <SelectFieldLoader />}
              <SelectFieldArrow $isOpen={'$open' in props} />
            </SelectFieldInputSide>
          </SelectFieldInput>
        </Frame>
      ))}
    </Row>
    <Row>
      <Label>SelectFieldInput :hover</Label>
      {inputStates.slice(0, 6).map((props, index) => (
        <Frame key={index}>
          <SelectFieldInput
            $open={false}
            $error={false}
            $disabled={false}
            $skeleton={false}
            $blur={false}
            $loading={false}
            $multiple={false}
            {...props}
            data-vr-state="hover"
          >
            <SelectFieldInputLeftSide>
              <SelectFieldInputNative placeholder="SelectFieldInputNative" />
            </SelectFieldInputLeftSide>
            <SelectFieldInputSide>
              <SelectFieldClearButton />
              <SelectFieldArrow />
            </SelectFieldInputSide>
          </SelectFieldInput>
        </Frame>
      ))}
    </Row>
    <Row>
      <Label>SelectFieldStyled</Label>
      {(
        [
          { $fullWidth: false, $disabled: false },
          { $fullWidth: true, $disabled: false },
          { $fullWidth: false, $disabled: true },
        ] as const
      ).map((props, index) => (
        <Frame key={index}>
          <SelectFieldStyled {...props}>
            <SelectFieldLabel>SelectFieldLabel</SelectFieldLabel>
            <SelectFieldInput
              $open={false}
              $error={false}
              $disabled={props.$disabled}
              $skeleton={false}
              $blur={false}
              $loading={false}
              $multiple
            >
              <SelectFieldInputLeftSide>
                <SelectFieldValues>
                  <SelectFieldValueList>
                    <SelectFieldValueListItem onDelete={noop}>
                      SelectFieldValueListItem
                    </SelectFieldValueListItem>
                    <SelectFieldValueListItem>Chip</SelectFieldValueListItem>
                  </SelectFieldValueList>
                </SelectFieldValues>
              </SelectFieldInputLeftSide>
              <SelectFieldInputSide>
                <SelectFieldArrow $isOpen />
              </SelectFieldInputSide>
            </SelectFieldInput>
            <SelectFieldErrorText>SelectFieldErrorText</SelectFieldErrorText>
          </SelectFieldStyled>
        </Frame>
      ))}
    </Row>
    <Row>
      <Label>value parts</Label>
      <Frame>
        <SelectFieldValue>
          <SelectFieldValueColor $color="#0F9D58" />
          <SelectFieldColorValueText>
            SelectFieldColorValueText
          </SelectFieldColorValueText>
        </SelectFieldValue>
      </Frame>
      <Frame>
        <SelectFieldValue>
          <SelectFieldValueText>
            SelectFieldValueText with a long text that is cut
          </SelectFieldValueText>
        </SelectFieldValue>
      </Frame>
      <Frame>
        <SelectFieldSkeleton />
      </Frame>
      <Frame>
        <SelectFieldSearchSimpleIcon $focus={false} />
        <SelectFieldSearchSimpleIcon $focus />
        <SelectFieldSearchIcon $focus={false} />
        <SelectFieldSearchIcon $focus />
        <SelectFieldLoader />
        <SelectFieldArrow />
        <SelectFieldArrow $isOpen />
      </Frame>
      <Frame>
        <SelectFieldInputNative
          placeholder="disabled"
          disabled
        />
        <SelectFieldInputNative defaultValue="SelectFieldInputNative" />
      </Frame>
      <Frame>
        <SelectFieldPlaceholder $open={false}>closed</SelectFieldPlaceholder>{' '}
        <SelectFieldPlaceholder $open>open</SelectFieldPlaceholder>
      </Frame>
    </Row>
  </Page>
);

// Open lists: the SelectModal of a select, rendered open and without a
// portal, like SelectField renders it.

interface OpenModalProps extends SelectModalGeneralProps {
  value?: ValueType;
  multiple?: boolean;
  placement?: SelectFieldPlacement;
  width?: number;
}

const OpenModal: React.FC<OpenModalProps> = ({
  value = null,
  multiple = false,
  placement = 'bottom-left',
  width = 259,
  contentHeight,
  ...props
}) => {
  const selectModalRef = useRef<HTMLDivElement>(null);
  const isKeyboardOpen = useRef(false);

  return (
    <SelectModal
      isOpen
      disablePortal
      x={0}
      y={0}
      width={width}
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

/** Scrolls the option list of the modal inside once mounted. */
const Scrolled: React.FC<React.PropsWithChildren<{ top: number }>> = ({
  top,
  children,
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    // Once the group has subscribed to its content (it sets its scroll top
    // again then).
    document.fonts.ready.then(() =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          // option → list of options → scrollable group content
          const content =
            ref.current?.querySelector('[data-index]')?.parentElement
              ?.parentElement;
          if (content && !cancelled) {
            content.scrollTop = top;
          }
        }),
      ),
    );

    return () => {
      cancelled = true;
    };
  }, [top]);

  return <div ref={ref}>{children}</div>;
};

interface ModalCase {
  name: string;
  props: OpenModalProps;
  /** The space the open list takes below (or above) the anchor. */
  height: number;
}

const ColorModalCase: React.FC<{ state?: string }> = ({ state }) => {
  const theme = useTheme();
  const data: SelectFieldData = [
    { color: theme.colors.accent.primary, value: 'Accent' },
    { color: 'red', value: 'Red' },
    { color: 'green', value: 'Green', label: 'Green label' },
    { color: 'blue', value: 'Blue' },
  ];

  return (
    <ModalCell
      name="color, accent selected"
      height={190}
      state={state}
      props={{
        data,
        value: { color: theme.colors.accent.primary, value: 'Accent' },
      }}
    />
  );
};

const ModalCell: React.FC<ModalCase & { state?: string; scroll?: number }> = ({
  name,
  props,
  height,
  state,
  scroll,
}) => {
  const top = props.placement?.startsWith('top') ?? false;
  const modal = (
    <Anchor>
      <OpenModal {...props} />
    </Anchor>
  );

  return (
    <Cell
      data-vr-state={state}
      data-vr-target={state && '*'}
    >
      <Label>{name}</Label>
      {top && <div style={{ height }} />}
      {scroll ? <Scrolled top={scroll}>{modal}</Scrolled> : modal}
      {!top && <div style={{ height }} />}
    </Cell>
  );
};

const modalCases: ModalCase[] = [
  {
    name: 'strings, value',
    props: { data: strings, value: 'Vue' },
    height: 220,
  },
  {
    name: 'selectedColor',
    props: { data: strings, value: 'Vue', selectedColor: '#7B61FF' },
    height: 220,
  },
  {
    name: 'multiple',
    props: { data: strings, multiple: true, value: ['React', 'Svelte'] },
    height: 220,
  },
  {
    name: 'disableSelect',
    props: { data: strings, value: 'React', disableSelect: true },
    height: 220,
  },
  {
    name: 'disableScrollbar',
    props: { data: strings.slice(0, 6), disableScrollbar: true },
    height: 250,
  },
  {
    name: 'empty item',
    props: {
      data: [{ type: 'empty', label: 'По вашему запросу ничего не найдено' }],
    },
    height: 120,
  },
  {
    name: 'empty item, icon, md',
    props: {
      size: 'md',
      data: [
        {
          type: 'empty',
          label: 'Ничего',
          icon: <LockCircleIcon />,
        },
      ],
    },
    height: 120,
  },
  {
    name: 'empty prop, no data',
    props: {
      data: [],
      empty: <Typography variant="body-s-medium">Empty node</Typography>,
    },
    height: 60,
  },
  {
    name: 'icons, disabled, end, long',
    props: { data: iconData, value: 'dall-e' },
    height: 220,
  },
  { name: 'plans', props: { data: planData, value: 'premium' }, height: 170 },
  { name: 'sort', props: { data: sortData, value: 'desc' }, height: 220 },
  {
    name: 'preset (collapse)',
    props: { data: presetData, openedModel: 'favorite' },
    height: 220,
  },
  { name: 'bold', props: { data: boldData }, height: 200 },
  { name: 'radio', props: { data: radioData }, height: 220 },
  {
    name: 'radio large',
    props: { data: radioData, size: 'large' },
    height: 430,
  },
  { name: 'checkbox', props: { data: checkboxData }, height: 200 },
  {
    name: 'checkbox groups',
    props: { data: checkboxGroupData },
    height: 220,
  },
  {
    name: 'checkbox groups large',
    props: { data: checkboxGroupData, size: 'large' },
    height: 430,
  },
  {
    name: 'small',
    props: { data: sizeData, value: 'React', openedModel: 'gpt' },
    height: 220,
  },
  {
    name: 'md',
    props: { data: sizeData, value: 'React', openedModel: 'gpt', size: 'md' },
    height: 220,
  },
  {
    name: 'large',
    props: {
      data: sizeData,
      value: 'React',
      openedModel: 'gpt',
      size: 'large',
    },
    height: 430,
  },
  {
    name: 'tabs, contentWidth 350',
    props: { data: strings, tabs, contentWidth: 350 },
    height: 270,
  },
  {
    name: 'search, contentHeight 300',
    props: {
      data: sizeData,
      search: true,
      searchPlaceholder: 'Поиск...',
      contentHeight: 300,
    },
    height: 330,
  },
  {
    name: 'after',
    props: { data: strings, after: afterData, size: 'md' },
    height: 300,
  },
  {
    name: 'shortcut: md, disableSelect, after',
    props: {
      data: iconData,
      after: afterData,
      size: 'md',
      disableSelect: true,
      contentWidth: 269,
    },
    height: 300,
  },
  { name: 'blur', props: { data: strings, blur: true }, height: 220 },
  {
    name: 'modalWidth 320px',
    props: { data: strings.slice(0, 3), modalWidth: '320px' },
    height: 140,
  },
  {
    name: 'compactWidth',
    props: { data: ['A', 'Bb', 'Ccc'], compactWidth: true },
    height: 140,
  },
  {
    name: 'contentHeight fit-content',
    props: { data: strings.slice(0, 8), contentHeight: 'fit-content' },
    height: 320,
  },
  {
    name: 'contentHeight 120',
    props: { data: strings, contentHeight: 120 },
    height: 150,
  },
  {
    name: 'top-left',
    props: { data: strings.slice(0, 4), placement: 'top-left' },
    height: 190,
  },
  {
    name: 'top-right',
    props: { data: strings.slice(0, 4), placement: 'top-right' },
    height: 190,
  },
  {
    name: 'bottom-right (styled as top)',
    props: { data: strings.slice(0, 4), placement: 'bottom-right' },
    height: 190,
  },
  {
    name: 'bottom-center',
    props: { data: strings.slice(0, 4), placement: 'bottom-center' },
    height: 190,
  },
  {
    name: 'modalStyles',
    props: { data: strings.slice(0, 3), modalStyles: { opacity: 0.6 } },
    height: 140,
  },
];

export const SelectOptionsMatrix: React.FC = () => (
  <Page>
    <Row>
      {modalCases.map((modalCase) => (
        <ModalCell
          key={modalCase.name}
          {...modalCase}
        />
      ))}
      <ColorModalCase />
      <ModalCell
        name="scrolled: top shadow"
        props={{ data: strings, value: 'Bothub' }}
        height={220}
        scroll={60}
      />
      <ModalCell
        name="scrolled to the end"
        props={{ data: strings }}
        height={220}
        scroll={1000}
      />
    </Row>
  </Page>
);

// The same lists with every element in a forced state.

const stateModalCases: ModalCase[] = [
  { name: 'strings', props: { data: strings, value: 'Vue' }, height: 220 },
  {
    name: 'selectedColor',
    props: {
      data: strings.slice(0, 3),
      value: 'Vue',
      selectedColor: '#7B61FF',
    },
    height: 140,
  },
  { name: 'icons', props: { data: iconData, value: 'dall-e' }, height: 220 },
  { name: 'plans', props: { data: planData }, height: 170 },
  { name: 'sort', props: { data: sortData }, height: 220 },
  {
    name: 'preset',
    props: { data: presetData, openedModel: 'favorite' },
    height: 220,
  },
  { name: 'bold', props: { data: boldData }, height: 200 },
  { name: 'radio', props: { data: radioData }, height: 220 },
  { name: 'checkbox', props: { data: checkboxData }, height: 200 },
  {
    name: 'checkbox groups',
    props: { data: checkboxGroupData },
    height: 220,
  },
  {
    name: 'large',
    props: {
      data: sizeData,
      value: 'React',
      openedModel: 'gpt',
      size: 'large',
    },
    height: 430,
  },
  {
    name: 'tabs, search',
    props: {
      data: strings,
      tabs,
      search: true,
      searchPlaceholder: 'Поиск...',
      contentWidth: 350,
    },
    height: 330,
  },
];

export const SelectOptionStatesMatrix: React.FC = () => (
  <Page>
    {['hover', 'active', 'focus focus-visible focus-within'].map((state) => (
      <React.Fragment key={state}>
        <Label>:{state}</Label>
        <Row>
          {stateModalCases.map((modalCase) => (
            <ModalCell
              key={modalCase.name}
              state={state}
              {...modalCase}
            />
          ))}
          {state === 'hover' && <ColorModalCase state={state} />}
        </Row>
      </React.Fragment>
    ))}
  </Page>
);

// SelectModal's legacy styled parts.

const PartFrame = styled.div`
  position: relative;
  width: 300px;
  height: 180px;
  border: 1px dashed #555;
`;

export const SelectModalPartsMatrix: React.FC = () => (
  <Page>
    <Row>
      <Label>SelectModalPositionWrapper</Label>
      {(
        [
          { $blur: false, $placement: 'bottom-left' },
          { $blur: true, $placement: 'bottom-left' },
          { $blur: false, $placement: 'top-right' },
          { $blur: false, $placement: 'bottom-left', $width: '220px' },
          { $blur: false, $placement: 'bottom-left', $compactWidth: true },
        ] as const
      ).map((props, index) => (
        <PartFrame key={index}>
          <SelectModalPositionWrapper {...props}>
            <SelectModalContent>
              <SelectModalGroups
                $size={(['small', 'md', 'large'] as const)[index % 3]}
              >
                <SelectModalTabsContainer>
                  <SelectModalTabs
                    tabs={tabs!.tabs}
                    defaultTabId="text"
                  />
                </SelectModalTabsContainer>
                <SelectModalSearch
                  startIcon={<SearchSimpleIcon />}
                  placeholder="SelectModalSearch"
                />
                <SelectModalAfter>
                  <Typography>{Object.keys(props).join(' ')}</Typography>
                </SelectModalAfter>
              </SelectModalGroups>
            </SelectModalContent>
          </SelectModalPositionWrapper>
        </PartFrame>
      ))}
    </Row>
    <Row>
      <Label>SelectModalStyled</Label>
      {(
        [
          { $isOpen: true, $placement: 'bottom-left' },
          { $isOpen: false, $placement: 'bottom-left' },
          { $isOpen: true, $placement: 'bottom-left', $disablePortal: true },
          { $isOpen: true, $placement: 'top-left', $disablePortal: true },
          { $isOpen: true, $placement: 'bottom-center', $contentWidth: 250 },
        ] as const
      ).map((props, index) => (
        <PartFrame key={index}>
          <SelectModalStyled
            {...props}
            style={{ top: 70, left: 20 }}
          >
            <SelectModalPositionWrapper
              $blur={false}
              $placement={props.$placement}
            >
              <Typography>{Object.keys(props).join(' ')}</Typography>
            </SelectModalPositionWrapper>
          </SelectModalStyled>
        </PartFrame>
      ))}
    </Row>
  </Page>
);

// Real selects, opened by a click on the trigger once the fonts are loaded.

const Opened: React.FC<
  React.PropsWithChildren<{ selectors: string[]; width?: number }>
> = ({ selectors, width = 280, children }) => {
  const ref = useRef<HTMLDivElement>(null);
  const selectorsRef = useRef(selectors);

  useEffect(() => {
    let cancelled = false;
    // The click doesn't reach the document: the dropdowns opened before by
    // the other cells (LangSwitcher closes on a click outside) stay open.
    const stop = (event: Event) => event.stopPropagation();
    const click = (index: number) => {
      const selector = selectorsRef.current[index];
      if (cancelled || selector === undefined) return;
      document.body.addEventListener('click', stop);
      ref.current?.querySelector<HTMLElement>(selector)?.click();
      document.body.removeEventListener('click', stop);
      // The next trigger once the previous one has rendered (and an
      // animation of react-spring has jumped to its end).
      requestAnimationFrame(() =>
        requestAnimationFrame(() => click(index + 1)),
      );
    };
    document.fonts.ready.then(() => click(0));

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div
      ref={ref}
      style={{ width, padding: '250px 0' }}
    >
      {children}
    </div>
  );
};

const triggerSelectors = ['[data-test="open"]'];

const openCases: [string, SelectFieldProps][] = [
  ['portal', { label: 'Label', value: 'Vue', data: strings }],
  [
    'disablePortal',
    { label: 'Label', value: 'Vue', data: strings, disablePortal: true },
  ],
  [
    'multiple',
    { multiple: true, value: ['React', 'Vue'], data: strings, blur: true },
  ],
  [
    'search input',
    {
      enableInput: true,
      inputType: 'search',
      inputValue: 'Query',
      data: presetData,
      openedModel: 'favorite',
    },
  ],
  [
    'placeholder, error',
    { placeholder: 'Placeholder', error: 'Error', data: iconData },
  ],
  [
    'clearable, tabs, contentWidth',
    {
      clearable: true,
      value: 'React',
      data: strings,
      tabs,
      contentWidth: 350,
    },
  ],
  [
    'top-right, contentWidth 269, md',
    {
      value: 'React',
      data: iconData,
      after: afterData,
      size: 'md',
      placement: 'top-right',
      contentWidth: 269,
    },
  ],
];

export const SelectOpenMatrix: React.FC = () => (
  <Page>
    <Row>
      {openCases.map(([name, props]) => (
        <Opened
          key={name}
          selectors={triggerSelectors}
        >
          <Label>{name}</Label>
          <SelectField
            dataTest="open"
            {...props}
          />
        </Opened>
      ))}
      <Opened selectors={['button']}>
        <Label>shortcut: children trigger, top-right</Label>
        <SelectField
          size="md"
          disableSelect
          contentWidth={269}
          placement="top-right"
          data={iconData}
          after={afterData}
        >
          <SelectFieldConsumer>
            {({ selectRef, handleSelectClick }) => (
              <Button
                ref={selectRef as React.RefObject<HTMLButtonElement>}
                onClick={handleSelectClick}
              >
                <LightningIcon />
              </Button>
            )}
          </SelectFieldConsumer>
        </SelectField>
      </Opened>
    </Row>
  </Page>
);

// LangSwitcher

const langSwitcherProps: LangSwitcherProps = {
  lang: { label: 'Язык:', value: 'RU' },
  region: { label: 'Регион:', value: 'RU' },
  dataRegions: [
    { icon: <FlagRUIcon />, value: 'RU', label: 'Россия' },
    { icon: <FlagKZIcon />, value: 'KZ', label: 'Казахстан' },
    { icon: <LanguageIcon />, value: 'GLOBAL', label: 'Все' },
  ],
  dataLanguages: [
    { value: 'RU', label: 'Русский' },
    { value: 'EN', label: 'English' },
    { value: 'FR', label: 'Français' },
    { value: 'ES', label: 'Español' },
    { value: 'PT', label: 'Português' },
  ],
  onChange: noop,
};

const LangCell = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  width: 340px;
`;

export const LangSwitcherMatrix: React.FC = () => (
  <Page>
    <Row>
      <Label>LangSwitcher</Label>
      <LangCell>
        <LangSwitcher {...langSwitcherProps} />
      </LangCell>
      <LangCell>
        <LangSwitcher
          {...langSwitcherProps}
          region={{ label: 'Регион:', value: 'GLOBAL' }}
          lang={{ label: 'Язык:', value: 'unknown' }}
        />
      </LangCell>
      {['hover', 'active', 'focus focus-visible'].map((state) => (
        <LangCell
          key={state}
          data-vr-state={state}
          data-vr-target="*"
        >
          <Label>:{state}</Label>
          <LangSwitcher {...langSwitcherProps} />
        </LangCell>
      ))}
    </Row>
    <Row>
      <LangCell>
        <Label>open</Label>
        <Opened
          selectors={['button']}
          width={340}
        >
          <LangCell>
            <LangSwitcher {...langSwitcherProps} />
          </LangCell>
        </Opened>
      </LangCell>
      <LangCell>
        <Label>open, the language select open</Label>
        <Opened
          selectors={['button', '[data-test="lang-select"]']}
          width={340}
        >
          <LangCell>
            <LangSwitcher {...langSwitcherProps} />
          </LangCell>
        </Opened>
      </LangCell>
      <LangCell
        data-vr-state="hover"
        data-vr-target="*"
      >
        <Label>open :hover</Label>
        <Opened
          selectors={['button']}
          width={340}
        >
          <LangCell>
            <LangSwitcher {...langSwitcherProps} />
          </LangCell>
        </Opened>
      </LangCell>
    </Row>
  </Page>
);

// BadgeSelectDropdown

const badgeOptions: SelectFieldData = [
  { icon: <Gpt35Icon />, value: 'model-1', label: 'Model 1' },
  { icon: <Gpt35Icon />, value: 'model-2', label: 'Model 2' },
  { icon: <Gpt35Icon />, value: 'model-3', label: 'Model 3' },
  { icon: <DallEIcon />, value: 'model-4', label: 'Model 4' },
  { icon: <MjWhiteIcon />, value: 'model-5', label: 'Model 5' },
];

const badgeCases: [string, Omit<BadgeSelectDropdownProps, 'options'>][] = [
  ['primary', { value: badgeOptions[1] }],
  ['secondary', { variant: 'secondary', value: badgeOptions[1] }],
  ['string value', { value: 'String value' }],
  ['no value', {}],
  [
    'label node',
    {
      value: {
        value: 'node',
        label: <Typography variant="body-s-semibold">Node</Typography>,
      },
    },
  ],
  ['colorButtonOpened', { value: badgeOptions[0], colorButtonOpened: 'red' }],
  ['className', { value: badgeOptions[0], className: 'custom' }],
];

const NarrowFrame = styled.div`
  width: 120px;
  border: 1px dashed #555;
`;

const OverriddenBadge = styled(BadgeSelectDropdown)`
  padding: 10px 16px;
  border-radius: 8px;
`;

export const BadgeSelectDropdownMatrix: React.FC = () => (
  <Page>
    <Row>
      <Label>BadgeSelectDropdown</Label>
      {badgeCases.map(([name, props]) => (
        <BadgeSelectDropdown
          key={name}
          options={badgeOptions}
          {...props}
        />
      ))}
      <NarrowFrame>
        <BadgeSelectDropdown
          options={badgeOptions}
          value="A very long option label"
        />
      </NarrowFrame>
      <OverriddenBadge
        options={badgeOptions}
        value={badgeOptions[2]}
      />
    </Row>
    {['hover', 'active', 'focus focus-visible'].map((state) => (
      <Row key={state}>
        <Label>:{state}</Label>
        {badgeCases.slice(0, 2).map(([name, props]) => (
          <State
            key={name}
            data-vr-state={state}
            data-vr-target="*"
          >
            <BadgeSelectDropdown
              options={badgeOptions}
              {...props}
            />
          </State>
        ))}
      </Row>
    ))}
    <Row>
      {(
        [
          ['open', { value: badgeOptions[1] }],
          [
            'open, colorButtonOpened, bottom-center',
            {
              value: badgeOptions[1],
              colorButtonOpened: '#7B61FF',
              placement: 'bottom-center',
            },
          ],
          [
            'open, compactWidth, md, search',
            {
              value: badgeOptions[3],
              compactWidth: true,
              size: 'md',
              search: true,
              searchPlaceholder: 'Поиск',
            },
          ],
          [
            'open, secondary, contentWidth 300, large',
            {
              variant: 'secondary',
              value: badgeOptions[0],
              contentWidth: 300,
              size: 'large',
            },
          ],
        ] as [string, Omit<BadgeSelectDropdownProps, 'options'>][]
      ).map(([name, props]) => (
        <Opened
          key={name}
          selectors={['button']}
        >
          <Label>{name}</Label>
          <BadgeSelectDropdown
            options={badgeOptions}
            {...props}
          />
        </Opened>
      ))}
    </Row>
    <Row>
      <Label>legacy parts</Label>
      {(
        [
          { $active: false, $variant: 'primary' },
          { $active: true, $variant: 'primary' },
          { $active: true, $variant: 'secondary', $colorButtonOpened: 'red' },
          { $active: false, $variant: 'primary', $colorButtonOpened: 'red' },
        ] as const
      ).map((props, index) => (
        <BadgeSelectDropdownTrigger
          key={index}
          type="button"
          {...props}
        >
          <BadgeSelectDropdownSpanStyled>
            BadgeSelectDropdownSpanStyled
          </BadgeSelectDropdownSpanStyled>
          <BadgeSelectDropdownTogglerArrow $open={props.$active} />
        </BadgeSelectDropdownTrigger>
      ))}
    </Row>
  </Page>
);

// A nested ThemeProvider: the fields and an open list without a portal take
// its colors. The list in the portal is the root theme's in the SCSS build
// (portals take the CSS variables of the root, see docs/scss-modules.md).

const NestedContent: React.FC = () => (
  <Row>
    <SelectField
      label="Label"
      value="React"
      data={strings}
      clearable
    />
    <SelectField
      placeholder="Placeholder"
      error="Error"
      data={strings}
    />
    <SelectField
      disabled
      value="React"
      data={strings}
    />
    <State
      data-vr-state="hover"
      data-vr-target="*"
    >
      <SelectField
        value="React"
        data={strings}
        clearable
      />
    </State>
    <BadgeSelectDropdown
      options={badgeOptions}
      value={badgeOptions[0]}
    />
    <ModalCell
      name="open, no portal"
      props={{ data: iconData, value: 'gpt' }}
      height={220}
    />
  </Row>
);

export const SelectNestedTheme: React.FC = () => {
  const theme = useTheme();
  const customTheme: Theme = {
    ...theme,
    scheme: 'custom',
    colors: {
      ...theme.colors,
      accent: {
        ...theme.colors.accent,
        primary: '#0F9D58',
        strong: '#0b7a44',
      },
      grayScale: {
        ...theme.colors.grayScale,
        gray1: '#3d6b55',
        gray2: '#2f5d47',
        gray3: '#16352a',
        gray4: '#123024',
        gray5: '#204a39',
        gray6: '#87CEAC',
        gray7: '#0a2a1f',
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
    </Page>
  );
};
