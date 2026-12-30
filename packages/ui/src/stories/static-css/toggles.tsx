import React, { useEffect, useRef } from 'react';
import {
  Accordion,
  AccordionArrow,
  AccordionBody,
  AccordionBodyContent,
  AccordionHead,
  AccordionLabel,
  AccordionStyled,
} from '@/ui/components/accordion';
import { Checkbox, CheckboxLabel } from '@/ui/components/checkbox';
import { Paginator } from '@/ui/components/pagination';
import { Radio } from '@/ui/components/radio';
import { Switch } from '@/ui/components/switch';
import { SwitcherSelect } from '@/ui/components/switcher-select';
import { Typography } from '@/ui/components/typography';
import { CheckSmallIcon, CloseIcon, StarsIcon } from '@/ui/icons';
import { Theme, ThemeProvider, themeVar, useTheme } from '@/ui/theme';
import { part } from '@/ui/utils/part';
import { Page, CenteredRow as Row, RowLabel as Label } from './page';
import styles from './toggles.module.scss';

// Every variant of Checkbox, Radio, Switch, Paginator, Accordion and
// SwitcherSelect, their hover / focus / active states (`data-vr-state`, see
// scripts/visual/shoot.mjs), the overrides the apps write and the parts they
// render themselves.

const Frame = part('div')({ className: styles.frame });

const states = ['hover', 'focus-visible', 'active'] as const;

/** Forces `state` on the descendants of its children that match `target`. */
const ForceState: React.FC<
  React.PropsWithChildren<{ state: string; target: string }>
> = ({ state, target, children }) => (
  <span
    data-vr-state={state}
    data-vr-target={target}
    style={{ display: 'inline-flex' }}
  >
    {children}
  </span>
);

/** Opens the accordions of its children once mounted (a click on each head). */
const OpenOnMount: React.FC<React.PropsWithChildren> = ({ children }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current
      ?.querySelectorAll<HTMLElement>('[role="button"][aria-expanded="false"]')
      .forEach((head) => head.click());
  }, []);

  return <div ref={ref}>{children}</div>;
};

// Checkbox

// Overrides of the apps (client, admin, nextjs-client).
const RowReverseCheckbox = part(Checkbox)({
  className: styles['row-reverse-checkbox'],
});

const PointerCheckbox = part(Checkbox)({
  className: styles['pointer-checkbox'],
});

const StartCheckbox = part(Checkbox)({ className: styles['start-checkbox'] });

const FlexCheckbox = part(Checkbox)({ className: styles['flex-checkbox'] });

const SmallCheckbox = part(Checkbox)({ size: 18 });

const GrayCheckbox = part(Checkbox)({
  checkedIcon: <CheckSmallIcon fill={themeVar('colors.grayScale.gray7')} />,
  checkedColor: themeVar('colors.grayScale.gray2'),
  className: styles['gray-checkbox'],
});

const checkboxCases: [string, React.ComponentProps<typeof Checkbox>][] = [
  ['unchecked', {}],
  ['checked', { defaultChecked: true }],
  ['disabled', { disabled: true }],
  ['disabled checked', { disabled: true, defaultChecked: true }],
  ['checkedColor', { defaultChecked: true, checkedColor: '#ff8800' }],
  [
    'checkedIcon',
    {
      defaultChecked: true,
      checkedIcon: <CloseIcon size={12} />,
      checkedColor: 'white',
    },
  ],
];

const CheckboxStates: React.FC<React.ComponentProps<typeof Checkbox>> = (
  props,
) => (
  <>
    <Checkbox {...props} />
    {states.map((state) => (
      <React.Fragment key={state}>
        {/* The block (hover) and the input (focus, active). */}
        <ForceState
          state={state}
          target="input + span"
        >
          <Checkbox
            {...props}
            label={state}
          />
        </ForceState>
        <Checkbox
          {...props}
          label={`input ${state}`}
          data-vr-state={state}
        />
      </React.Fragment>
    ))}
  </>
);

export const CheckboxMatrix: React.FC = () => (
  <Page>
    {checkboxCases.map(([name, props]) => (
      <Row key={name}>
        <Label>{name}</Label>
        <CheckboxStates {...props} />
      </Row>
    ))}
    <Row>
      <Label>focus-visible + hover</Label>
      <Checkbox
        defaultChecked
        label="checked"
        data-vr-state="focus-visible"
      />
      <ForceState
        state="hover focus-visible"
        target="input, input + span"
      >
        <Checkbox
          defaultChecked
          label="checked"
        />
      </ForceState>
      <ForceState
        state="hover focus-visible"
        target="input, input + span"
      >
        <Checkbox label="unchecked" />
      </ForceState>
    </Row>
    <Row>
      <Label>size</Label>
      {[16, 17, 18, 20, 24, 30].map((size) => (
        <Checkbox
          key={size}
          size={size}
          defaultChecked
          label={String(size)}
        />
      ))}
    </Row>
    <Row>
      <Label>skeleton</Label>
      {[16, 17, 18, 20, 24, 30].map((size) => (
        <Checkbox
          key={size}
          size={size}
          skeleton
        />
      ))}
      <Checkbox
        skeleton
        label
      />
      <Checkbox
        skeleton
        label="label"
      />
    </Row>
    <Row>
      <Label>label</Label>
      <Checkbox label="string" />
      <Checkbox
        label={
          <CheckboxLabel>
            <Typography variant="body-s-regular">CheckboxLabel</Typography>
            <StarsIcon size={16} />
          </CheckboxLabel>
        }
      />
      <Checkbox label={<span>node</span>} />
      <Checkbox label />
    </Row>
    <Row>
      <Label>layout</Label>
      <Frame>
        <Checkbox
          label="displayFlex"
          displayFlex
        />
      </Frame>
      <Frame>
        <Checkbox
          label="fullWidth"
          fullWidth
        />
      </Frame>
      <Frame>
        <Checkbox
          label="rowReverse"
          rowReverse
        />
      </Frame>
      <Frame>
        <Checkbox
          label="rowReverse fullWidth"
          rowReverse
          fullWidth
          defaultChecked
        />
      </Frame>
      <Frame>
        <Checkbox
          label="preventScrollOnFocus"
          preventScrollOnFocus
          displayFlex
          defaultChecked
          data-vr-state="focus-visible"
        />
      </Frame>
    </Row>
    <Row>
      <Label>styled()</Label>
      <RowReverseCheckbox label="row-reverse" />
      <PointerCheckbox
        label="pointer-events"
        defaultChecked
      />
      <StartCheckbox
        label={
          <CheckboxLabel>
            <Typography variant="body-m-regular">
              flex-start
              <br />
              two lines
            </Typography>
          </CheckboxLabel>
        }
      />
      <Frame>
        <FlexCheckbox label="display: flex" />
      </Frame>
      <SmallCheckbox
        label="attrs size 18"
        defaultChecked
      />
      <GrayCheckbox
        label="checkedIcon, checkedColor"
        defaultChecked
      />
      <ForceState
        state="hover"
        target="input + span"
      >
        <GrayCheckbox
          label="hover"
          defaultChecked
        />
      </ForceState>
      <GrayCheckbox
        label="disabled"
        defaultChecked
        disabled
      />
    </Row>
  </Page>
);

// Radio

const OverriddenRadio = part(Radio)({ className: styles['overridden-radio'] });

// Like ThemeCardTopbarRadio.
const AttrsRadio = part(Radio)({
  onClick: (event: React.MouseEvent) => event.stopPropagation(),
});

const radioCases: [string, React.ComponentProps<typeof Radio>][] = [
  ['unchecked', {}],
  ['checked', { defaultChecked: true }],
  ['disabled', { disabled: true }],
  ['disabled checked', { disabled: true, defaultChecked: true }],
];

export const RadioMatrix: React.FC = () => (
  <Page>
    {radioCases.map(([name, props]) => (
      <Row key={name}>
        <Label>{name}</Label>
        <Radio
          {...props}
          name={name}
        />
        <Radio
          {...props}
          label="label"
        />
        {states.map((state) => (
          <React.Fragment key={state}>
            <ForceState
              state={state}
              target="input + span"
            >
              <Radio
                {...props}
                label={state}
              />
            </ForceState>
            <Radio
              {...props}
              label={`input ${state}`}
              data-vr-state={state}
            />
          </React.Fragment>
        ))}
      </Row>
    ))}
    <Row>
      <Label>icon</Label>
      <Radio
        label="icon"
        icon={<StarsIcon size={16} />}
      />
      <Radio
        label="icon disabled"
        disabled
        icon={<Typography variant="body-s-regular">soon</Typography>}
      />
    </Row>
    <Row>
      <Label>skeleton</Label>
      <Radio skeleton />
      <Radio
        skeleton
        label
      />
      <Radio
        skeleton
        label="label"
      />
    </Row>
    <Row>
      <Label>label</Label>
      <Radio label={<span>node</span>} />
      <Radio label />
    </Row>
    <Row>
      <Label>styled()</Label>
      <OverriddenRadio
        label="gap 16px"
        defaultChecked
      />
      <AttrsRadio label="attrs onClick" />
    </Row>
  </Page>
);

// Switch

// Overrides of the apps (client, admin).
const ReverseSwitch = part(Switch)({ className: styles['reverse-switch'] });

const SmallTextSwitch = part(Switch)({
  className: styles['small-text-switch'],
});

const WideSwitch = part(Switch)({ className: styles['wide-switch'] });

const switchCases: [string, React.ComponentProps<typeof Switch>][] = [
  ['off', {}],
  ['on', { defaultChecked: true }],
  ['disabled', { disabled: true }],
  ['disabled on', { disabled: true, defaultChecked: true }],
];

export const SwitchMatrix: React.FC = () => (
  <Page>
    {switchCases.map(([name, props]) => (
      <Row key={name}>
        <Label>{name}</Label>
        <Switch {...props} />
        <Switch
          {...props}
          label="label"
        />
        {states.map((state) => (
          <React.Fragment key={state}>
            <Switch
              {...props}
              label={`input ${state}`}
              data-vr-state={state}
            />
            <ForceState
              state={state}
              target="label"
            >
              <Switch
                {...props}
                label={`labels ${state}`}
              />
            </ForceState>
          </React.Fragment>
        ))}
      </Row>
    ))}
    <Row>
      <Label>value</Label>
      <Switch
        value
        label="value"
      />
      <Switch
        checked
        label="checked"
        readOnly
      />
    </Row>
    <Row>
      <Label>styled()</Label>
      <ReverseSwitch label="row-reverse, min-content label" />
      <SmallTextSwitch
        label="input-sm label"
        defaultChecked
      />
      <WideSwitch
        label="--switch-width"
        defaultChecked
      />
    </Row>
  </Page>
);

// Paginator

const noop = () => {};

export const PaginatorMatrix: React.FC = () => (
  <Page>
    {(
      [
        [1, 1],
        [1, 3],
        [1, 10],
        [5, 10],
        [10, 10],
        [null, 10],
      ] as const
    ).map(([current, lastPage]) => (
      <Row key={`${current}-${lastPage}`}>
        <Label>
          {current ?? 'null'} / {lastPage}
        </Label>
        <Paginator
          current={current}
          lastPage={lastPage}
          onChange={noop}
        />
        <Paginator
          current={current}
          lastPage={lastPage}
          arrowStyles="caret"
          onChange={noop}
        />
      </Row>
    ))}
    {states.map((state) => (
      <Row key={state}>
        <Label>{state}</Label>
        <ForceState
          state={state}
          target="button"
        >
          <Paginator
            current={2}
            lastPage={4}
            onChange={noop}
          />
        </ForceState>
        <ForceState
          state={state}
          target="button"
        >
          <Paginator
            current={2}
            lastPage={4}
            arrowStyles="caret"
            onChange={noop}
          />
        </ForceState>
      </Row>
    ))}
  </Page>
);

// Accordion

// Overrides of the apps (nextjs-client).
const HowWorksAccordion = part(Accordion)({
  className: styles['how-works-accordion'],
});

const FaqAccordion = part(Accordion)({ className: styles['faq-accordion'] });

// The plan accordion of the client app: the parts selected in an Accordion
// and in an AccordionStyled.
const PlanAccordionBox = part(Accordion)({
  className: styles['plan-accordion'],
});

const AgentAccordionBox = part(AccordionStyled)({
  className: styles['plan-accordion'],
});

/** The agent accordion of the client app, its open state from outside. */
const AgentAccordion: React.FC<{ open: boolean }> = ({ open }) => (
  <AgentAccordionBox>
    <AccordionHead
      $isDefaultVariant
      $isOpen={open}
      role="button"
      tabIndex={0}
      aria-expanded={open}
    >
      <AccordionLabel>Agent plan</AccordionLabel>
      <AccordionArrow $isOpen={open} />
    </AccordionHead>
    <AccordionBody
      $isDefaultVariant
      $isOpen={open}
      inert={!open}
    >
      <AccordionBodyContent $isOpen={open}>
        <Typography variant="body-m-regular">Steps of the plan</Typography>
      </AccordionBodyContent>
    </AccordionBody>
  </AgentAccordionBox>
);

/** The parts with every combination of their props. */
const AccordionParts: React.FC<{ open: boolean; defaultVariant: boolean }> = ({
  open,
  defaultVariant,
}) => (
  <AccordionStyled>
    <AccordionHead
      $isDefaultVariant={defaultVariant}
      $isOpen={open}
    >
      <AccordionLabel>parts</AccordionLabel>
      <AccordionArrow
        $isOpen={open}
        size={16}
        style={{ marginLeft: 'auto' }}
      />
    </AccordionHead>
    <AccordionBody
      $isDefaultVariant={defaultVariant}
      $isOpen={open}
    >
      <AccordionBodyContent $isOpen={open}>
        <Typography
          variant="body-m-regular"
          component="p"
          className={`bh-accordion__text ${open ? '' : 'bh-accordion__text-closed'}`}
        >
          AccordionText
        </Typography>
      </AccordionBodyContent>
    </AccordionBody>
  </AccordionStyled>
);

const longText =
  'A long answer that wraps onto a few lines.\nA second paragraph after a line break, which the text keeps (white-space: pre-wrap).';

const AccordionVariants: React.FC = () => (
  <>
    {(['default', 'with-icon'] as const).map((variant) => (
      <Row key={variant}>
        <Label>{variant}</Label>
        <Frame>
          <Accordion
            label="String child"
            variant={variant}
          >
            {longText}
          </Accordion>
        </Frame>
        <Frame>
          <Accordion
            label={<span>Node label and child</span>}
            variant={variant}
          >
            <Typography variant="body-s-regular">A node child</Typography>
          </Accordion>
        </Frame>
        {states.map((state) => (
          <Frame key={state}>
            <Accordion
              label={state}
              variant={variant}
              data-vr-state={state}
              data-vr-target='[role="button"]'
            >
              {longText}
            </Accordion>
          </Frame>
        ))}
      </Row>
    ))}
    <Row>
      <Label>styled()</Label>
      <Frame>
        <HowWorksAccordion label="How it works">{longText}</HowWorksAccordion>
      </Frame>
      <Frame>
        <FaqAccordion label="FAQ">{longText}</FaqAccordion>
      </Frame>
      <Frame>
        <PlanAccordionBox label="Plan">{longText}</PlanAccordionBox>
      </Frame>
    </Row>
  </>
);

export const AccordionMatrix: React.FC = () => (
  <Page>
    <Row>
      <Label>closed</Label>
    </Row>
    <AccordionVariants />
    <Row>
      <Label>open</Label>
    </Row>
    <OpenOnMount>
      <Page>
        <AccordionVariants />
      </Page>
    </OpenOnMount>
    <Row>
      <Label>styled parts</Label>
      {[false, true].map((open) => (
        <React.Fragment key={String(open)}>
          <Frame>
            <AgentAccordion open={open} />
          </Frame>
          {[true, false].map((defaultVariant) => (
            <Frame key={String(defaultVariant)}>
              <AccordionParts
                open={open}
                defaultVariant={defaultVariant}
              />
            </Frame>
          ))}
        </React.Fragment>
      ))}
    </Row>
  </Page>
);

// SwitcherSelect

const OverriddenSwitcherSelect = part(SwitcherSelect)({
  className: styles['overridden-switcher-select'],
});

export const SwitcherSelectMatrix: React.FC = () => (
  <Page>
    <Row>
      <Label>defaultOption</Label>
      <SwitcherSelect options={['API', 'Dashboard']} />
      <SwitcherSelect
        options={['API', 'Dashboard']}
        defaultOption={1}
      />
      <SwitcherSelect options={['A long first option', 'B']} />
    </Row>
    {states.map((state) => (
      <Row key={state}>
        <Label>{state}</Label>
        <ForceState
          state={state}
          target="button"
        >
          <SwitcherSelect options={['API', 'Dashboard']} />
        </ForceState>
      </Row>
    ))}
    <Row>
      <Label>styled()</Label>
      <OverriddenSwitcherSelect
        options={['API', 'Dashboard']}
        defaultOption={1}
      />
    </Row>
  </Page>
);

// A nested theme

const NestedContent: React.FC = () => (
  <Page>
    <Row>
      <Checkbox label="unchecked" />
      <Checkbox
        label="checked"
        defaultChecked
      />
      <ForceState
        state="hover"
        target="input + span"
      >
        <Checkbox
          label="hover"
          defaultChecked
        />
      </ForceState>
      <Checkbox
        label="disabled"
        defaultChecked
        disabled
      />
      <Radio label="radio" />
      <Radio
        label="checked"
        defaultChecked
      />
      <Radio
        label="disabled"
        disabled
      />
      <Switch label="off" />
      <Switch
        label="on"
        defaultChecked
      />
    </Row>
    <Row>
      <Paginator
        current={2}
        lastPage={5}
        onChange={noop}
      />
      <SwitcherSelect options={['API', 'Dashboard']} />
    </Row>
    <Row>
      <Frame>
        <Accordion label="default">{longText}</Accordion>
      </Frame>
      <Frame>
        <OpenOnMount>
          <Accordion
            label="with-icon, open"
            variant="with-icon"
          >
            {longText}
          </Accordion>
        </OpenOnMount>
      </Frame>
    </Row>
  </Page>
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
        strong: '#0b7a44',
      },
      grayScale: {
        ...theme.colors.grayScale,
        gray1: '#3d6b55',
        gray2: '#2f5d47',
        gray3: '#16352a',
        gray4: '#123024',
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
