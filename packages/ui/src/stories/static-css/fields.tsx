import React from 'react';
import { EmailCircleIcon, UploadIcon } from '@/ui/icons';
import {
  TextField,
  TextFieldErrorText,
  TextFieldLabel,
  TextFieldProps,
} from '@/ui/components/text-field';
import {
  TextAreaField,
  TextAreaFieldBlock,
  TextAreaFieldProps,
  TextAreaFieldTextArea,
} from '@/ui/components/text-area-field';
import {
  FileField,
  FileFieldLabel,
  FileFieldProps,
} from '@/ui/components/file-field';
import { DropzoneField } from '@/ui/components/dropzone-field';
import { RangeField, RangeFieldProps } from '@/ui/components/range-field';
import { Typography } from '@/ui/components/typography';
import { Theme, ThemeProvider, useTheme } from '@/ui/theme';
import { part } from '@/ui/utils/part';
import { Page, Row, RowLabel as Label } from './page';
import styles from './fields.module.scss';

// Every variant of TextField, TextAreaField, FileField, DropzoneField and
// RangeField, the overrides apps write, the interactive states
// (`data-vr-state`, see scripts/visual/shoot.mjs) and a nested theme.

const Frame = part('div')({ className: styles.frame });

/** A wrapper for the forced states, for fields that don't pass props on. */
const State = part('div')({ className: styles.state });

const files = [
  new File(['a'], 'notes.txt', { type: 'text/plain' }),
  new File(['b'], 'a-very-long-report-name-2024.pdf', {
    type: 'application/pdf',
  }),
  new File(['c'], 'table.xlsx'),
  new File(['d'], 'letter.docx'),
  new File(['e'], 'picture.png', { type: 'image/png' }),
];

// The states forced on a field: hover and active on its block, a keyboard
// focus on its input (and focus-within on the block and the field).
interface ForcedState {
  name: string;
  state: string;
  /** The elements inside the field the states are forced on. */
  target?: string;
}

const textFieldStates: ForcedState[] = [
  { name: 'hover', state: 'hover', target: 'label' },
  { name: 'focus-within', state: 'focus-within', target: 'label' },
  {
    name: 'focus-visible',
    state: 'focus focus-visible focus-within',
    target: 'label, input',
  },
  { name: 'active', state: 'active', target: 'label, input' },
];

const textFieldCases: [string, TextFieldProps][] = [
  ['placeholder', { placeholder: 'Placeholder' }],
  ['value', { value: 'Value' }],
  ['label', { label: 'Label', placeholder: 'Placeholder' }],
  ['error', { label: 'Label', value: 'Value', error: 'Error message' }],
  ['error=true', { value: 'Value', error: true }],
  ['disabled', { label: 'Label', value: 'Value', disabled: true }],
  ['disabled+error', { value: 'Value', disabled: true, error: 'Error' }],
  ['skeleton', { label: 'Label', skeleton: true }],
  ['skeleton, no label', { skeleton: true }],
  ['startIcon', { placeholder: 'Placeholder', startIcon: <EmailCircleIcon /> }],
  [
    'startIcon disabled',
    { value: 'Value', startIcon: <EmailCircleIcon />, disabled: true },
  ],
  ['endIcon', { value: 'Value', endIcon: <EmailCircleIcon /> }],
  ['search', { type: 'search', value: 'Query' }],
  ['search empty', { type: 'search', placeholder: 'Search' }],
  ['password', { type: 'password', value: 'secret' }],
  ['color', { type: 'color', value: '#1c64f2' }],
  ['number', { type: 'number', value: '42' }],
  ['clearable', { clearable: true, value: 'Value' }],
  ['clearable big', { clearable: true, bigClearButton: true, value: 'Value' }],
  ['clearable disabled', { clearable: true, value: 'Value', disabled: true }],
  ['readonly', { readonly: true, value: 'Read only' }],
  [
    'inputStyles',
    { value: 'Value', inputStyles: { height: 60, borderRadius: 18 } },
  ],
];

const TextFieldRows: React.FC<{ variant: TextFieldProps['variant'] }> = ({
  variant,
}) => (
  <>
    <Row>
      <Label>TextField {variant}</Label>
      {textFieldCases.map(([name, props]) => (
        <TextField
          key={name}
          variant={variant}
          aria-label={name}
          {...props}
        />
      ))}
    </Row>
    <Row>
      <Label>fullWidth</Label>
      <Frame>
        <TextField
          variant={variant}
          fullWidth
          label="Label"
          value="Value"
        />
      </Frame>
    </Row>
    {textFieldStates.map(({ name, state, target }) => (
      <Row key={name}>
        <Label>
          {variant} :{name}
        </Label>
        {(
          [
            { placeholder: 'Placeholder' },
            { value: 'Value', clearable: true },
            { value: 'Value', startIcon: <EmailCircleIcon />, error: 'Error' },
            { value: 'Value', clearable: true, disabled: true },
            { type: 'search', value: 'Query' },
            { skeleton: true },
          ] as TextFieldProps[]
        ).map((props, index) => (
          <TextField
            key={index}
            variant={variant}
            data-vr-state={state}
            data-vr-target={target}
            {...props}
          />
        ))}
      </Row>
    ))}
  </>
);

// Overrides written like in the apps.

const SearchField = part(TextField)({
  fullWidth: true,
  variant: 'secondary',
  className: styles['search-field'],
});

const HexCodeField = part(TextField)({
  variant: 'secondary',
  className: styles['hex-code-field'],
});

// admin: a label with an important mark.
const ImportantLabel = part(TextFieldLabel)({
  className: styles['important-label'],
});

const BlockSelector = part('div')({ className: styles['block-selector'] });

export const TextFieldMatrix: React.FC = () => (
  <Page>
    <TextFieldRows variant="primary" />
    <TextFieldRows variant="secondary" />
  </Page>
);

export const TextFieldOverridesMatrix: React.FC = () => (
  <Page>
    <Row>
      <Label>styled(TextField)</Label>
      <Frame>
        <SearchField
          placeholder="Search"
          value="Query"
          type="search"
        />
      </Frame>
      <HexCodeField value="#1C64F2" />
      <TextField
        className={styles['as-section']}
        label="forwardedAs section"
        value="Value"
      />
      <TextField
        className="custom"
        style={{ width: 200 }}
        label="style width 200"
      />
    </Row>
    <Row>
      <Label>label parts</Label>
      <TextField
        label={<TextFieldLabel>TextFieldLabel node</TextFieldLabel>}
        value="Value"
      />
      <TextField
        label={<ImportantLabel>styled(TextFieldLabel)</ImportantLabel>}
        value="Value"
      />
      <TextFieldErrorText>TextFieldErrorText</TextFieldErrorText>
      <TextFieldLabel>
        TextFieldLabel <EmailCircleIcon size={16} />
      </TextFieldLabel>
    </Row>
    <Row>
      <Label>part selectors</Label>
      <BlockSelector>
        <TextField
          value="Value"
          clearable
          data-vr-state="hover"
          data-vr-target="label"
        />
      </BlockSelector>
    </Row>
  </Page>
);

const textAreaStates: ForcedState[] = [
  { name: 'hover', state: 'hover', target: 'div > div' },
  {
    name: 'focus-visible',
    state: 'focus focus-visible focus-within',
    target: 'div > div, textarea',
  },
  { name: 'active', state: 'active', target: 'div > div, textarea' },
];

const textAreaCases: [string, TextAreaFieldProps][] = [
  ['placeholder', { placeholder: 'Placeholder' }],
  ['label', { label: 'Label', defaultValue: 'Value' }],
  ['error', { label: 'Label', error: 'Error message' }],
  ['error=true', { defaultValue: 'Value', error: true }],
  ['disabled', { label: 'Label', defaultValue: 'Value', disabled: true }],
  ['skeleton', { label: 'Label', skeleton: true }],
  ['glow', { placeholder: 'Placeholder', glow: true }],
  ['glow error', { placeholder: 'Placeholder', glow: true, error: 'Error' }],
  ['glow disabled', { placeholder: 'Placeholder', glow: true, disabled: true }],
];

// nextjs-client: the text of an article and its block.
const ArticleTextArea = part(TextAreaField)({
  className: styles['article-text-area'],
});

const ArticleTextAreaBlock = part(TextAreaFieldBlock)({
  className: styles['article-text-area-block'],
});

// nextjs-client: the text of an attachment.
const ContentTextArea = part(TextAreaField)({
  className: styles['content-text-area'],
});

// client: the system prompt of a chat.
const SystemPrompt = part('div')({ className: styles['system-prompt'] });

export const TextAreaFieldMatrix: React.FC = () => (
  <Page>
    <Row>
      <Label>TextAreaField</Label>
      {textAreaCases.map(([name, props]) => (
        <TextAreaField
          key={name}
          aria-label={name}
          {...props}
        />
      ))}
    </Row>
    <Row>
      <Label>fullWidth</Label>
      <Frame>
        <TextAreaField
          fullWidth
          label="Label"
          defaultValue="Value"
        />
      </Frame>
    </Row>
    {textAreaStates.map(({ name, state, target }) => (
      <Row key={name}>
        <Label>:{name}</Label>
        {(
          [
            { placeholder: 'Placeholder' },
            { defaultValue: 'Value', error: 'Error' },
            { defaultValue: 'Value', disabled: true },
            { skeleton: true },
            { placeholder: 'Placeholder', glow: true },
          ] as TextAreaFieldProps[]
        ).map((props, index) => (
          <State
            key={index}
            data-vr-state={state}
            data-vr-target={target}
          >
            <TextAreaField {...props} />
          </State>
        ))}
      </Row>
    ))}
    <Row>
      <Label>legacy block $focus</Label>
      {(
        [
          {},
          { $focus: true },
          { $focus: true, $error: true },
          { $focus: true, $disabled: true },
          { $skeleton: true },
          { $glow: true },
        ] as const
      ).map((props, index) => (
        <Frame key={index}>
          <TextAreaField
            renderTextAreaBlock={({ textarea }) => (
              <TextAreaFieldBlock
                $focus={false}
                $error={false}
                $disabled={false}
                $skeleton={false}
                {...props}
              >
                <TextAreaFieldTextArea
                  {...textarea}
                  placeholder="renderTextAreaBlock"
                />
              </TextAreaFieldBlock>
            )}
          />
        </Frame>
      ))}
    </Row>
    <Row>
      <Label>styled(TextAreaField)</Label>
      <Frame>
        <ArticleTextArea
          defaultValue="Article"
          renderTextAreaBlock={(blockProps) => (
            <ArticleTextAreaBlock
              $disabled={blockProps.disabled}
              $error={blockProps.error}
              $focus={blockProps.focus}
              $skeleton={blockProps.skeleton}
            >
              <TextAreaFieldTextArea {...blockProps.textarea} />
              <Typography
                variant="body-s-medium"
                style={{ position: 'absolute', right: 16, bottom: 14 }}
              >
                actions
              </Typography>
            </ArticleTextAreaBlock>
          )}
        />
      </Frame>
      <ContentTextArea
        defaultValue="Content"
        className="custom"
      />
      <SystemPrompt>
        <TextAreaField
          fullWidth
          defaultValue="System prompt"
        />
      </SystemPrompt>
    </Row>
  </Page>
);

const fileFieldCases: [string, FileFieldProps][] = [
  ['placeholder', { placeholder: 'Upload files' }],
  ['label', { label: 'Files', placeholder: 'Upload files' }],
  ['files', { label: 'Files', files }],
  ['fullNameFiles', { files: files.slice(0, 2), fullNameFiles: true }],
  ['error', { label: 'Files', placeholder: 'Upload', error: 'Error' }],
  ['error=true', { placeholder: 'Upload', error: true }],
  ['disabled', { label: 'Files', files: files.slice(0, 2), disabled: true }],
  ['closed', { label: 'Files', open: false }],
  ['closed disabled', { open: false, disabled: true }],
  ['closed error', { open: false, error: true }],
  ['icon', { placeholder: 'Upload', icon: <UploadIcon size={16} /> }],
];

const fileFieldStates: ForcedState[] = [
  { name: 'hover', state: 'hover' },
  { name: 'focus-visible', state: 'focus focus-visible', target: 'input' },
  { name: 'active', state: 'active', target: 'label' },
];

const FileBlockSelector = part('div')({
  className: styles['file-block-selector'],
});

export const FileFieldMatrix: React.FC = () => (
  <Page>
    <Row>
      <Label>FileField</Label>
      {fileFieldCases.map(([name, props]) => (
        <FileField
          key={name}
          {...props}
        />
      ))}
    </Row>
    <Row>
      <Label>fullWidth</Label>
      <Frame>
        <FileField
          fullWidth
          label="Files"
          files={files.slice(0, 3)}
        />
      </Frame>
    </Row>
    {fileFieldStates.map(({ name, state, target }) => (
      <Row key={name}>
        <Label>:{name}</Label>
        {(
          [
            { placeholder: 'Upload files' },
            { files: files.slice(0, 2) },
            { placeholder: 'Upload', error: 'Error' },
            { placeholder: 'Upload', disabled: true },
            { open: false },
          ] as FileFieldProps[]
        ).map((props, index) => (
          <FileField
            key={index}
            data-vr-state={state}
            data-vr-target={target}
            {...props}
          />
        ))}
      </Row>
    ))}
    <Row>
      <Label>parts</Label>
      <FileField
        label={<FileFieldLabel>FileFieldLabel node</FileFieldLabel>}
        placeholder="Upload"
      />
      <FileBlockSelector>
        <FileField
          // The text of the selector the parent styles
          // eslint-disable-next-line no-template-curly-in-string
          placeholder="${FileFieldBlock}"
          className="custom"
          style={{ width: 240 }}
        />
      </FileBlockSelector>
    </Row>
  </Page>
);

const DropzonePlaceholder: React.FC = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
    <Typography variant="body-l-semibold">Excel .xlsx</Typography>
    <Typography variant="body-m-regular">Drop a document here</Typography>
  </div>
);

export const DropzoneFieldMatrix: React.FC = () => (
  <Page>
    <Row>
      <Label>DropzoneField</Label>
      <DropzoneField placeholder={<DropzonePlaceholder />} />
      <DropzoneField
        leftLabel="Left label"
        rightLabels={['Formats: .xlsx', 'Up to 20MB']}
        placeholder={<DropzonePlaceholder />}
      />
      <DropzoneField
        leftLabel={<Typography variant="body-s-medium">Node label</Typography>}
        rightLabels={[<Typography key="a">node</Typography>]}
        placeholder="String placeholder"
        error="Error message"
      />
      <DropzoneField
        placeholder="Disabled"
        disabled
      />
    </Row>
    <Row>
      <Label>fullWidth</Label>
      <DropzoneField
        fullWidth
        leftLabel="Full width"
        placeholder={<DropzonePlaceholder />}
      />
    </Row>
    <Row>
      <Label>states</Label>
      <DropzoneField
        placeholder="data-dragged"
        data-dragged="true"
      />
      <DropzoneField
        placeholder=":active"
        data-vr-state="active"
      />
      <DropzoneField
        placeholder=":hover"
        data-vr-state="hover"
      />
      <DropzoneField
        placeholder=":focus-visible"
        data-vr-state="focus-within"
        data-vr-target="input"
      />
      <DropzoneField
        placeholder="className + style"
        className="custom"
        style={{ width: 200 }}
      />
    </Row>
  </Page>
);

const rangeFieldCases: [string, RangeFieldProps][] = [
  ['basic', { min: 0, max: 100, value: 30 }],
  ['label', { label: 'Label', min: 0, max: 100, value: 60 }],
  [
    'formatValue',
    {
      label: 'Formatted',
      min: 0,
      max: 10,
      value: 4,
      formatValue: (value) => `${value} items`,
    },
  ],
  ['range', { min: 0, max: 100, value: [20, 70] }],
  ['error', { label: 'Label', value: 50, max: 100, error: 'Error message' }],
  ['disabled', { label: 'Label', min: 0, max: 100, value: 50, disabled: true }],
  ['skeleton', { label: 'Label', skeleton: true }],
  [
    'label node',
    {
      label: (
        <Typography
          variant="input-sm"
          className="bh-range-field__label"
        >
          RangeFieldLabel node
        </Typography>
      ),
      value: 10,
      max: 100,
    },
  ],
];

const OverriddenRange = part(RangeField)({
  className: styles['overridden-range'],
});

export const RangeFieldMatrix: React.FC = () => (
  <Page>
    <Row>
      <Label>RangeField</Label>
      {rangeFieldCases.map(([name, props]) => (
        <Frame key={name}>
          <RangeField {...props} />
        </Frame>
      ))}
    </Row>
    <Row>
      <Label>fullWidth</Label>
      <Frame>
        <RangeField
          fullWidth
          label="Full width"
          max={100}
          value={80}
        />
      </Frame>
      <Frame>
        <OverriddenRange
          label="styled(RangeField)"
          max={100}
          value={40}
        />
      </Frame>
    </Row>
    <Row>
      <Label>states</Label>
      {(['hover', 'focus focus-visible', 'active'] as const).map((state) => (
        <Frame key={state}>
          <State
            data-vr-state={state}
            data-vr-target="[role='slider'], span"
          >
            <RangeField
              label={state}
              max={100}
              value={50}
            />
          </State>
        </Frame>
      ))}
    </Row>
  </Page>
);

const NestedContent: React.FC = () => (
  <Row>
    <TextField
      label="TextField"
      value="Value"
      startIcon={<EmailCircleIcon />}
      clearable
    />
    <TextField
      variant="secondary"
      value="Secondary"
      data-vr-state="focus-within"
      data-vr-target="label"
    />
    <TextAreaField
      label="TextAreaField"
      defaultValue="Value"
    />
    <FileField
      label="FileField"
      files={files.slice(0, 2)}
    />
    <Frame>
      <RangeField
        label="RangeField"
        max={100}
        value={30}
        formatValue={(value) => `${value}%`}
      />
    </Frame>
    <DropzoneField
      leftLabel="DropzoneField"
      placeholder="Placeholder"
    />
  </Row>
);

export const FieldsNestedTheme: React.FC = () => {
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
      critic: '#ff9800',
      grayScale: {
        ...theme.colors.grayScale,
        gray1: '#87CEAC',
        gray2: '#2f5d47',
        gray3: '#16352a',
        gray4: '#123326',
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
