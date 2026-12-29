import React, { useLayoutEffect, useRef } from 'react';
import { Globals } from '@react-spring/web';
import { styled } from 'styled-components';
import {
  IInputMessageFile,
  IInputMessageVoiceFile,
  InputMessage,
  InputMessageFiles,
  InputMessageProps,
} from '@/ui/components/input-message';
import { ThemeCards } from '@/ui/components/theme-cards';
import { ThemePreview, ThemePreviewProps } from '@/ui/components/theme-preview';
import { ThemeSchemes, ThemeSchemesProps } from '@/ui/components/theme-schemes';
import { ThemeButton } from '@/ui/components/theme-schemes/theme-button';
import {
  ThemeSwitcher,
  ThemeSwitcherItem,
  ThemeSwitcherItemBackground,
  ThemeSwitcherItemContent,
  ThemeSwitcherList,
  ThemeSwitcherMode,
  ThemeSwitcherStyled,
} from '@/ui/components/theme-switcher';
import { Button } from '@/ui/components/button';
import { Typography } from '@/ui/components/typography';
import { LightIcon, QueueIcon } from '@/ui/icons';
import {
  ColorSchemeNamesArray,
  Theme,
  ThemeMode,
  ThemeProvider,
  THEMES,
  useTheme,
} from '@/ui/theme';
import photo from '@/ui/components/image-fullscreen/stories/assets/image-4.png';

// Every state of InputMessage, every variant of ThemeCards, ThemeSchemes,
// ThemeButton, ThemeSwitcher and ThemePreview, the overrides the apps write
// with styled(), forced interactive states (`data-vr-state`, see
// scripts/visual/shoot.mjs) and nested themes: the visual regression check of
// their migration to SCSS modules (see docs/scss-modules.md). The state
// targets are plain DOM selectors, so the same stories run on the
// styled-components build.

// The transitions of react-spring (the tooltips) end at once, so that the
// screenshots of two builds show the same frame. Only the stories of this
// matrix load this module.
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
  gap: 16px;
`;

const Cell = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
  max-width: 560px;
`;

const SmallCell = styled(Cell)`
  width: auto;
`;

const WideCell = styled(Cell)`
  max-width: 100%;
`;

const Label = styled.code`
  color: #888;
  font-size: 11px;
`;

const states = ['hover', 'focus-visible', 'active', 'hover active'] as const;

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

/** Dispatches an event on the matching descendants once they are mounted. */
const DispatchOnMount: React.FC<
  React.PropsWithChildren<{ target: string; event: () => Event }>
> = ({ target, event, children }) => {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    // After the effects of the children: they set the focus.
    const timeout = setTimeout(() => {
      ref.current
        ?.querySelectorAll<HTMLElement>(target)
        .forEach((element) => element.dispatchEvent(event()));
    }, 50);

    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={ref}
      style={{ display: 'contents' }}
    >
      {children}
    </div>
  );
};

/**
 * Stops the SVG animations of the document (the spinner of a send button) at
 * the same moment in every screenshot; the screenshot script stops the CSS
 * ones. A decorator of the stories.
 */
export const PausedSvgAnimations: React.FC = () => {
  useLayoutEffect(() => {
    const pause = () =>
      document.querySelectorAll('svg').forEach((svg) => {
        svg.pauseAnimations();
        svg.setCurrentTime(0.3);
      });
    pause();
    const timeout = setTimeout(pause, 150);

    return () => clearTimeout(timeout);
  }, []);

  return null;
};

const click = () => new MouseEvent('click', { bubbles: true });
const mouseOver = () => new MouseEvent('mouseover', { bubbles: true });
const dragEnter = () => new MouseEvent('dragenter', { bubbles: true });
const enter = () =>
  new KeyboardEvent('keydown', { key: 'Enter', bubbles: true });

const noop = () => {};

// InputMessage

const longText =
  'Объясни разницу между SCSS-модулями и styled-components: что происходит при сборке, что остаётся в рантайме и почему перерисовка становится дешевле. ';

const Composer: React.FC<InputMessageProps> = (props) => (
  <InputMessage
    autoFocus={false}
    placeholder="Спроси о чем-нибудь..."
    attachAriaLabel="Прикрепить"
    sendAriaLabel="Отправить"
    voiceAriaLabel="Записать"
    pauseVoiceAriaLabel="Пауза"
    resumeVoiceAriaLabel="Продолжить"
    cancelEditAriaLabel="Отменить"
    deleteVoiceAriaLabel="Удалить голосовое"
    deleteFileAriaLabel="Удалить файл"
    {...props}
  />
);

const Actions = () => (
  <>
    <Button
      variant="text"
      startIcon={<QueueIcon />}
      iconSize={24}
    />
    <Button variant="secondary">Веб-поиск и другие длинные параметры</Button>
  </>
);

const HeaderSlots = styled.div`
  display: flex;
  gap: 8px;
`;

const header = (
  <HeaderSlots>
    <Button variant="secondary">Первый кадр</Button>
    <Button variant="secondary">Последний кадр</Button>
  </HeaderSlots>
);

const editingProps = {
  isEditing: true,
  editingTitle: 'Редактирование',
  editFiles: 'photo.png, ',
  editString: longText,
  resetEdit: noop,
};

const inputStates: Record<string, InputMessageProps> = {
  empty: {},
  text: { message: 'Привет' },
  'long text': { message: longText.repeat(3) },
  'text over the max height': { message: longText.repeat(16) },
  'line breaks': { message: 'Раз\nДва\nТри\nЧетыре' },
  disabled: { disabled: true },
  'disabled, text': { disabled: true, message: 'Привет', voice: true },
  textAreaDisabled: { textAreaDisabled: true },
  'textAreaDisabled, no placeholder': {
    textAreaDisabled: true,
    placeholder: '',
  },
  'textAreaDisabled, text': { textAreaDisabled: true, message: 'Привет' },
  sendDisabled: { sendDisabled: true, message: 'Привет', voice: true },
  sendLoading: { sendLoading: true, message: 'Привет', voice: true },
  'onStop (generating)': { onStop: noop, voice: true },
  hiddenSend: { hiddenSend: true, voice: true },
  hideUploadFile: { hideUploadFile: true },
  uploadFileDisabled: { uploadFileDisabled: true },
  voice: { voice: true },
  'actions, sendAddon': {
    actions: <Actions />,
    sendAddon: '≈ 1 200 CAPS',
    voice: true,
  },
  sendWarning: {
    sendDisabled: true,
    sendWarning: 'Не хватает CAPS: уменьшите длительность или пополните баланс',
  },
  'imageRequiredText, sendWarning': {
    imageRequiredText: 'Добавьте картинку',
    sendWarning: <b>Не хватает CAPS</b>,
  },
  header: { header, message: 'Привет' },
  'header, disabled': { header, disabled: true },
  editing: { editingProps, message: longText },
  'editing, sendLoading, header': {
    editingProps,
    header,
    sendLoading: true,
    message: longText,
  },
  'rows, name, style': {
    rows: 4,
    name: 'message',
    style: { letterSpacing: '2px', height: 200 },
    message: 'Привет',
  },
};

export const InputMatrix: React.FC = () => (
  <Page>
    <Row>
      {Object.entries(inputStates).map(([label, props]) => (
        <Cell key={label}>
          <Label>{label}</Label>
          <Composer {...props} />
        </Cell>
      ))}
      <Cell>
        <Label>sendDisabledReason after Enter</Label>
        <DispatchOnMount
          target="textarea"
          event={enter}
        >
          <Composer
            message="Привет"
            sendDisabled
            sendDisabledReason="Сохраняем настройки чата…"
          />
        </DispatchOnMount>
      </Cell>
      <Cell>
        <Label>files dragged over</Label>
        <DispatchOnMount
          target="textarea"
          event={dragEnter}
        >
          <Composer />
        </DispatchOnMount>
      </Cell>
    </Row>
    <WideCell>
      <Label>as wide as the page</Label>
      <Composer
        message={longText.repeat(3)}
        actions={<Actions />}
        voice
      />
    </WideCell>
  </Page>
);

/** The field with the focus: its border has the accent color. */
export const InputFocus: React.FC = () => (
  <Page>
    <Composer
      autoFocus
      message={longText}
      voice
    />
  </Page>
);

const buttonTargets = {
  attach: '[aria-label="Прикрепить"]',
  send: '[aria-label="Отправить"]',
  voice: '[aria-label="Записать"]',
  'cancel editing': '[aria-label="Отменить"]',
  'delete a file': '[aria-label="Удалить файл"]',
  'delete a voice': '[aria-label="Удалить голосовое"]',
};

const fileOf = (
  name: string,
  previewUrl: string | null = null,
  type = '',
): IInputMessageFile => ({
  name,
  previewUrl,
  native: new File([name], name, { type }),
});

const files: Record<string, IInputMessageFile> = {
  // Not a real PNG: the chip shows the preview instead of a thumbnail.
  image: fileOf('photo.png', photo, 'image/png'),
  // An image that never loads keeps its skeleton.
  loading: fileOf('loading.jpg', 'data:image/png;base64,AAAA', 'image/jpeg'),
  txt: fileOf('notes.txt'),
  docx: fileOf('report.docx'),
  xlsx: fileOf('table.xlsx'),
  pdf: fileOf('report.pdf'),
  other: fileOf('archive.zip'),
  long: fileOf('a-very-long-name-of-a-file-that-does-not-fit.pdf'),
  video: fileOf('first.mp4', null, 'video/mp4'),
  video2: fileOf('second.mp4', null, 'video/mp4'),
};

// An empty WAV: a recorded voice without a microphone.
const emptyWav =
  'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';

const voiceOf = (
  duration: number,
  waveData: number[],
): IInputMessageVoiceFile => ({
  src: `${emptyWav}#${duration}`,
  blob: new Blob([], { type: 'audio/wav' }),
  duration,
  waveData,
});

const voices = [
  voiceOf(4, [0.2, 0.5, 0.8, 0.4, 0.6, 0.3, 0.7, 0.2]),
  voiceOf(9, [0.4, 0.3, 0.6, 0.9, 0.5, 0.2, 0.4, 0.6]),
];

/** The field and each of its buttons in every interactive state. */
export const InputStatesMatrix: React.FC = () => (
  <Page>
    <Row>
      {states.map((state) => (
        <Cell key={state}>
          <Label>field {state}</Label>
          <ForceState
            state={state}
            target=":scope > div"
          >
            <Composer />
            <Composer disabled />
            <Composer textAreaDisabled />
          </ForceState>
          <Label>textarea {state}</Label>
          <ForceState
            state={state}
            target="textarea"
          >
            <Composer />
          </ForceState>
          {Object.entries(buttonTargets).map(([label, target]) => (
            <React.Fragment key={label}>
              <Label>
                {label} {state}
              </Label>
              <ForceState
                state={state}
                target={target}
              >
                <Composer
                  voice
                  editingProps={editingProps}
                  files={[files.pdf]}
                  voiceFiles={[voices[0]]}
                />
              </ForceState>
            </React.Fragment>
          ))}
          <Label>every button {state}: disabled, loading, generating</Label>
          <ForceState
            state={state}
            target="button"
          >
            <Composer
              voice
              disabled
              files={[files.pdf]}
            />
            <Composer
              voice
              sendDisabled
              uploadFileDisabled
            />
            <Composer
              voice
              sendLoading
            />
            <Composer onStop={noop} />
          </ForceState>
        </Cell>
      ))}
    </Row>
  </Page>
);

export const InputFilesMatrix: React.FC = () => (
  <Page>
    <Row>
      {Object.entries(files).map(([label, file]) => (
        <Cell key={label}>
          <Label>{label}</Label>
          <Composer files={[file]} />
        </Cell>
      ))}
      <Cell>
        <Label>three files, handleImageClick</Label>
        <Composer
          files={[files.image, files.docx, files.long]}
          handleImageClick={(file) => file}
        />
      </Cell>
      <Cell>
        <Label>more than three files</Label>
        <Composer
          files={Object.values(files)}
          message="Что в файлах?"
        />
      </Cell>
      <Cell>
        <Label>two videos, concatenateVideo</Label>
        <Composer
          files={[files.video, files.video2]}
          concatenateVideo="Видео будут объединены"
        />
      </Cell>
      <Cell>
        <Label>uploadFileLimit reached, textAreaDisabled</Label>
        <Composer
          files={[files.image]}
          uploadFileLimit={1}
          textAreaDisabled
        />
      </Cell>
      <Cell>
        <Label>disabled</Label>
        <Composer
          files={Object.values(files)}
          disabled
        />
      </Cell>
      {['hover', 'active', 'focus-visible'].map((state) => (
        <Cell key={state}>
          <Label>chips and the menu button {state}</Label>
          <ForceState
            state={state}
            target="[aria-haspopup], [aria-haspopup] *, div:has(> [aria-label='Удалить файл'])"
          >
            <Composer files={Object.values(files)} />
          </ForceState>
        </Cell>
      ))}
    </Row>
  </Page>
);

/** The menu with the rest of the files, open. */
export const InputFilesMenu: React.FC = () => (
  <Page>
    <DispatchOnMount
      target="[aria-haspopup]"
      event={click}
    >
      <Composer files={Object.values(files)} />
    </DispatchOnMount>
  </Page>
);

class SilentMediaRecorder extends EventTarget {
  static isTypeSupported = () => true;

  state: RecordingState = 'inactive';

  start() {
    this.state = 'recording';
  }

  pause() {
    this.state = 'paused';
  }

  resume() {
    this.state = 'recording';
  }

  stop() {
    this.state = 'inactive';
  }
}

/**
 * Records without a microphone, at a clock that stands still: the timer
 * shows 00:00 in every screenshot.
 */
const SilentRecorder: React.FC<React.PropsWithChildren> = ({ children }) => {
  const isInstalled = useRef(false);
  if (!isInstalled.current) {
    isInstalled.current = true;
    const now = Date.now();
    Date.now = () => now;
    window.MediaRecorder = SilentMediaRecorder as never;
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: async () => ({ getTracks: () => [] }) },
    });
  }

  return children;
};

const Recording: React.FC<InputMessageProps & { paused?: boolean }> = ({
  paused = false,
  ...props
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const clickOn = (label: string) =>
      ref.current
        ?.querySelector<HTMLElement>(`[aria-label="${label}"]`)
        ?.click();
    const timeouts = [setTimeout(() => clickOn('Записать'), 20)];
    if (paused) {
      timeouts.push(setTimeout(() => clickOn('Пауза'), 120));
    }

    return () => timeouts.forEach(clearTimeout);
  }, [paused]);

  return (
    <div ref={ref}>
      <Composer
        voice
        stopVoiceAriaLabel="Остановить"
        {...props}
      />
    </div>
  );
};

export const InputVoiceMatrix: React.FC = () => (
  <SilentRecorder>
    <Page>
      <Row>
        <Cell>
          <Label>one voice</Label>
          <Composer
            voice
            voiceFiles={[voices[0]]}
          />
        </Cell>
        <Cell>
          <Label>two voices, concatenateText</Label>
          <Composer
            voice
            voiceFiles={voices}
            concatenateText="Голосовые будут объединены в одно сообщение"
          />
        </Cell>
        <Cell>
          <Label>voices and files, disabled</Label>
          <Composer
            voice
            disabled
            files={[files.pdf, files.image]}
            voiceFiles={voices}
          />
        </Cell>
        <Cell>
          <Label>recording</Label>
          <Recording message="Привет" />
        </Cell>
        <Cell>
          <Label>recording, paused</Label>
          <Recording paused />
        </Cell>
        <Cell>
          <Label>recording, a voice and a file</Label>
          <Recording
            files={[files.pdf]}
            voiceFiles={[voices[0]]}
          />
        </Cell>
        {states.map((state) => (
          <Cell key={state}>
            <Label>recording, {state}</Label>
            <ForceState
              state={state}
              target="*"
            >
              <Recording />
              <Recording paused />
            </ForceState>
          </Cell>
        ))}
      </Row>
    </Page>
  </SilentRecorder>
);

// The chat field of client.
const ClientInput = styled(InputMessage).attrs({
  autoComplete: 'off',
})`
  width: 100%;

  @media (max-height: 500px) {
    textarea {
      max-height: 30svh;
    }
  }

  @media (max-width: ${({ theme }) => theme.tablet.maxWidth}) {
    textarea {
      font-size: 1rem;
      line-height: ${22 / 15};
    }
  }
`;

// The chat and table analysis fields of nextjs-client.
const NextInput = styled(InputMessage)`
  max-width: none;
`;

// The field of the tokenizer in nextjs-client.
const TokenizerInput = styled(InputMessage)`
  padding: 14px;
  height: 100%;
  > div {
    gap: unset;
  }
`;

// Rules for what the module sets with a class of its own.
const OverriddenInput = styled(InputMessage)`
  border: 2px dashed #ff8800;
  background: #223;
  box-shadow: none;
  cursor: wait;
  opacity: 0.9;
`;

const QueueFiles = styled(InputMessageFiles)``;

export const InputOverrides: React.FC = () => (
  <Page>
    <Label>client</Label>
    <ClientInput
      autoFocus={false}
      placeholder="Спроси о чем-нибудь..."
      message={longText.repeat(3)}
      actions={<Actions />}
    />
    <Label>nextjs-client: chat</Label>
    <NextInput
      autoFocus={false}
      placeholder="Спроси о чем-нибудь..."
      header={header}
    />
    <Label>nextjs-client: tokenizer</Label>
    <div style={{ height: 240 }}>
      <TokenizerInput
        autoFocus={false}
        hideUploadFile
        message="Привет"
      />
    </div>
    <Label>border, background, shadow, cursor, opacity</Label>
    {(['', 'hover', 'focus-within'] as const).map((state) => (
      <ForceState
        key={state}
        state={state}
        target=":scope > div"
      >
        <OverriddenInput autoFocus={false} />
        <OverriddenInput
          autoFocus={false}
          disabled
        />
      </ForceState>
    ))}
    <Label>forwardedAs</Label>
    <NextInput
      {...({ forwardedAs: 'input' } as object)}
      autoFocus={false}
      message="Привет"
    />
    <Label>InputMessageFiles on their own (message queue of client)</Label>
    <QueueFiles files={[files.image, files.pdf]} />
    <InputMessageFiles
      files={Object.values(files)}
      handleDeleteFile={noop}
      handleImageClick={(file) => file}
    />
  </Page>
);

// The theme components

const modes: ThemeMode[] = ['dark', 'light'];

const useOtherMode = (): ThemeMode =>
  useTheme().mode === 'dark' ? 'light' : 'dark';

/** The other mode and another scheme: a nested provider, as the apps do. */
const NestedTheme: React.FC<React.PropsWithChildren> = ({ children }) => (
  <ThemeProvider
    mode={useOtherMode()}
    scheme="strawberry"
  >
    <Surface>{children}</Surface>
  </ThemeProvider>
);

const Surface = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
  background: ${({ theme }) => theme.colors.base.black};
`;

/** A theme of the user, as client passes it. */
const createCustomTheme = (base: Theme): Theme => ({
  ...base,
  scheme: 'custom',
  bright: true,
  colors: {
    ...base.colors,
    accent: { ...base.colors.accent, primary: '#e8c547', primaryLight: '#ffe' },
    grayScale: { ...base.colors.grayScale, gray2: '#7a4b9d', gray7: '#203a2b' },
    custom: {
      ...base.colors.custom,
      background: '#451b1b',
      interface: { ...base.colors.custom.interface, text: '#9fe8ff' },
    },
  },
});

const customThemes = {
  dark: createCustomTheme(THEMES.standard.dark),
  light: createCustomTheme(THEMES.standard.light),
};

const CustomTheme: React.FC<React.PropsWithChildren> = ({ children }) => (
  <ThemeProvider
    scheme="custom"
    customTheme={customThemes[useTheme().mode]}
  >
    <Surface>{children}</Surface>
  </ThemeProvider>
);

const customColorsArray: ThemeSchemesProps['customColorsArray'] = [
  {
    dark: customThemes.dark.colors,
    light: customThemes.light.colors,
  },
  {
    dark: THEMES.lake.dark.colors,
    light: THEMES.lake.light.colors,
  },
];

const ComposerInTheme: React.FC = () => (
  <>
    <Composer
      autoFocus={false}
      files={Object.values(files)}
      voiceFiles={voices}
      concatenateText="Голосовые будут объединены в одно сообщение"
      editingProps={editingProps}
      message="Привет"
      sendWarning="Не хватает CAPS"
      actions={<Actions />}
      voice
    />
    <Composer disabled />
    <Composer sendLoading />
  </>
);

/** InputMessage in every scheme: its shadow depends on it too. */
export const InputThemes: React.FC = () => (
  <Page>
    <NestedTheme>
      <ComposerInTheme />
    </NestedTheme>
    <CustomTheme>
      <ComposerInTheme />
    </CustomTheme>
    <Row>
      {(['standard', ...ColorSchemeNamesArray.slice(2)] as const).map(
        (scheme) => (
          <SchemeTheme
            key={scheme}
            scheme={scheme}
          >
            <Label>{scheme}</Label>
            <Composer message="Привет" />
          </SchemeTheme>
        ),
      )}
    </Row>
  </Page>
);

const SchemeTheme: React.FC<
  React.PropsWithChildren<{ scheme: Theme['scheme'] }>
> = ({ scheme, children }) => (
  <ThemeProvider
    scheme={scheme}
    mode={useTheme().mode}
  >
    <Surface style={{ width: 340 }}>{children}</Surface>
  </ThemeProvider>
);

/** The menu of the files in a portal, inside a nested theme. */
export const InputFilesMenuNested: React.FC = () => (
  <NestedTheme>
    <InputFilesMenu />
  </NestedTheme>
);

const switcherModes: ThemeSwitcherMode[] = ['light', 'dark', 'system'];

const OverriddenSwitcher = styled.div`
  ${ThemeSwitcherItemBackground} {
    border-color: #ff8800;
  }

  ${ThemeSwitcherItem}:last-child {
    background: #453;
  }
`;

const ThemeSwitchers: React.FC = () => (
  <Row>
    {switcherModes.map((mode) => (
      <SmallCell key={mode}>
        <Label>{mode}</Label>
        <ThemeSwitcher mode={mode} />
      </SmallCell>
    ))}
    <SmallCell>
      <Label>defaultMode</Label>
      <ThemeSwitcher defaultMode="light" />
    </SmallCell>
  </Row>
);

export const ThemeSwitcherMatrix: React.FC = () => (
  <Page>
    <ThemeSwitchers />
    <Row>
      {[...states, 'focus'].map((state) => (
        <SmallCell key={state}>
          <Label>{state}</Label>
          <ForceState
            state={state}
            target="button"
          >
            <ThemeSwitcher mode="dark" />
          </ForceState>
        </SmallCell>
      ))}
    </Row>
    <Label>the exported parts, as selectors too</Label>
    <Row>
      {switcherModes.map((mode) => (
        <ThemeSwitcherStyled key={mode}>
          <ThemeSwitcherList>
            <ThemeSwitcherItemBackground $mode={mode} />
            {switcherModes.map((itemMode) => (
              <ThemeSwitcherItem key={itemMode}>
                <ThemeSwitcherItemContent>
                  <LightIcon />
                </ThemeSwitcherItemContent>
              </ThemeSwitcherItem>
            ))}
          </ThemeSwitcherList>
        </ThemeSwitcherStyled>
      ))}
      <OverriddenSwitcher>
        <ThemeSwitcherStyled>
          <ThemeSwitcherList>
            <ThemeSwitcherItemBackground $mode="dark" />
            <ThemeSwitcherItem>1</ThemeSwitcherItem>
            <ThemeSwitcherItem>2</ThemeSwitcherItem>
          </ThemeSwitcherList>
        </ThemeSwitcherStyled>
      </OverriddenSwitcher>
    </Row>
    <NestedTheme>
      <ThemeSwitchers />
    </NestedTheme>
    <CustomTheme>
      <ThemeSwitchers />
    </CustomTheme>
  </Page>
);

const themeCardTitles = {
  titleDark: 'Тёмная',
  titleLight: 'Светлая',
  titleSystem: 'Системная',
};

export const ThemeCardsMatrix: React.FC = () => (
  <Page>
    <ThemeCards />
    <ThemeCards
      {...themeCardTitles}
      initialChecked="dark"
      isSystemDark
    />
    <ThemeCards
      {...themeCardTitles}
      initialChecked="system"
      isSystemDark={false}
    />
    {[...states, 'focus'].map((state) => (
      <ForceState
        key={state}
        state={state}
        target="button, input"
      >
        <ThemeCards
          {...themeCardTitles}
          initialChecked="light"
        />
      </ForceState>
    ))}
    <NestedTheme>
      <ThemeCards
        {...themeCardTitles}
        initialChecked="light"
      />
    </NestedTheme>
    <CustomTheme>
      <ThemeCards
        {...themeCardTitles}
        initialChecked="dark"
      />
    </CustomTheme>
  </Page>
);

const Schemes: React.FC<Partial<ThemeSchemesProps>> = (props) => (
  <ThemeSchemes
    customTitle="Пользовательская тема"
    standardTitle="Стандартная тема"
    colorfulTitle="Цветная тема"
    activeScheme="iris"
    customColorsArray={customColorsArray}
    customThemeIndex={0}
    editTooltipText="Редактировать"
    resetTooltipText="Удалить"
    {...props}
  />
);

export const ThemeSchemesMatrix: React.FC = () => (
  <Page>
    <Schemes />
    <Schemes
      activeScheme="standard"
      customColorsArray={[]}
    />
    <Schemes
      activeScheme="custom"
      customThemeIndex={1}
    />
    <NestedTheme>
      <Schemes activeScheme="strawberry" />
    </NestedTheme>
    <CustomTheme>
      <Schemes activeScheme="custom" />
    </CustomTheme>
  </Page>
);

export const ThemeSchemesStatesMatrix: React.FC = () => (
  <Page>
    {[...states, 'focus'].map((state) => (
      <React.Fragment key={state}>
        <Label>{state}</Label>
        <ForceState
          state={state}
          target="button, input"
        >
          <Schemes activeScheme="custom" />
        </ForceState>
      </React.Fragment>
    ))}
  </Page>
);

/** A preview of every scheme in both modes, whatever the current theme is. */
const ThemeButtons: React.FC<{ active?: boolean; hasActions?: boolean }> = (
  props,
) => (
  <>
    {modes.map((mode) => (
      <Row key={mode}>
        {(['standard', ...ColorSchemeNamesArray.slice(2)] as const).map(
          (scheme) => (
            <SmallCell key={scheme}>
              <Label>
                {scheme} {mode}
              </Label>
              <ThemeButton
                theme={THEMES[scheme as keyof typeof THEMES][mode]}
                onClick={noop}
                editTooltipText={`${scheme} ${mode}`}
                resetTooltipText="Удалить"
                {...props}
              />
            </SmallCell>
          ),
        )}
        <SmallCell>
          <Label>custom {mode}</Label>
          <ThemeButton
            theme={customThemes[mode]}
            onClick={noop}
            editTooltipText={`custom ${mode}`}
            resetTooltipText="Удалить"
            {...props}
          />
        </SmallCell>
        <SmallCell>
          <Label>custom colors {mode}</Label>
          <ThemeButton
            theme={{ colors: customThemes[mode].colors, mode }}
            onClick={noop}
            editTooltipText={`custom ${mode}`}
            resetTooltipText="Удалить"
            {...props}
          />
        </SmallCell>
      </Row>
    ))}
  </>
);

export const ThemeButtonMatrix: React.FC = () => (
  <Page>
    <ThemeButtons />
    <ThemeButtons
      active
      hasActions
    />
    {states.map((state) => (
      <ForceState
        key={state}
        state={state}
        target="button"
      >
        <Label>{state}</Label>
        <ThemeButtons hasActions />
      </ForceState>
    ))}
  </Page>
);

/** The tooltips of the actions, open: in the colors of the previewed theme. */
export const ThemeButtonTooltips: React.FC<{ action?: 'edit' | 'delete' }> = ({
  action = 'edit',
}) => (
  <DispatchOnMount
    // The actions come after the button in the theme's frame.
    target={
      action === 'edit'
        ? 'div > button:first-child:not(:last-child)'
        : 'div > button:last-child:not(:first-child)'
    }
    event={mouseOver}
  >
    <Page style={{ gap: 60 }}>
      <ThemeButtons hasActions />
      <NestedTheme>
        <ThemeButtons
          active
          hasActions
        />
      </NestedTheme>
    </Page>
  </DispatchOnMount>
);

const previewColors: ThemePreviewProps['colors'] = {
  bg: '#0e0c15',
  message: { bg: '#1c64f2', text: '#ffffff' },
  interface: { bg: '#121825', text: '#ffffff' },
  icons: '#313e62',
  assistant: { text: '#cdd5da' },
  accent: '#e8c547',
  border: '#616d8d',
};

// As the personalization page of client passes the current theme.
const CurrentThemePreview: React.FC = () => {
  const { colors } = useTheme();

  return (
    <ThemePreview
      colors={{
        accent: colors.accent.primary,
        assistant: { text: colors.base.white },
        bg: colors.base.black,
        border: colors.grayScale.gray1,
        icons: colors.grayScale.gray2,
        interface: { bg: colors.grayScale.gray4, text: colors.base.white },
        message: { bg: colors.accent.primary, text: colors.base.white },
      }}
    />
  );
};

export const ThemePreviewMatrix: React.FC = () => (
  <Page>
    <Typography>ThemePreview</Typography>
    <ThemePreview colors={previewColors} />
    <CurrentThemePreview />
    <NestedTheme>
      <CurrentThemePreview />
    </NestedTheme>
  </Page>
);
