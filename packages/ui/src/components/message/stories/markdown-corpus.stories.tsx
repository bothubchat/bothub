import 'normalize.css';
import 'highlight.js/styles/base16/atlas.css';
import '@/ui/story-decorator/style.css';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Message,
  MessageAvatar,
  type MessageComponentsProps,
  type MessageVariant,
} from '@/ui/components/message';
import { BothubStyleSheetManager } from '@/ui/styles';
import { BothubUIProvider } from '@/ui/provider';
import { PortalElement } from '@/ui/components/portal';
import { ColorSchemeNamesArray, type ColorSchemeNames } from '@/ui/theme';
import { MARKDOWN_CORPUS } from '@/ui/tests/markdown-corpus';

interface MarkdownCorpusArgs {
  scheme: ColorSchemeNames;
  mode: 'dark' | 'light';
  variant: MessageVariant;
  color: string;
  caseId: string;
  width: number;
}

const COMPONENTS: MessageComponentsProps = {
  code: { copyLabel: 'Копировать код' },
  document: { copyLabel: 'Копировать' },
};

const MarkdownCorpusView = ({
  scheme,
  mode,
  variant,
  color,
  caseId,
  width,
}: MarkdownCorpusArgs) => (
  <BothubStyleSheetManager variant="main">
    <BothubUIProvider
      theme={{ scheme, mode, cssVariables: true }}
      globalStyle={{ scale: 'main' }}
    >
      <div
        style={{
          maxWidth: width,
          padding: 16,
          background: mode === 'dark' ? '#0E0C15' : '#FFFFFF',
        }}
      >
        {MARKDOWN_CORPUS.filter(
          ({ id }) => caseId === 'all' || id === caseId,
        ).map(({ id, title, markdown }) => (
          <section
            key={id}
            data-case={id}
            style={{ marginBottom: 32 }}
          >
            <div style={{ font: '12px monospace', color: '#888' }}>
              [{id}] {title}
            </div>
            <Message
              variant={variant}
              name="Bothub"
              color={color}
              avatar={<MessageAvatar variant="bot" />}
              components={COMPONENTS}
            >
              {markdown}
            </Message>
          </section>
        ))}
      </div>
      <PortalElement />
    </BothubUIProvider>
  </BothubStyleSheetManager>
);

/**
 * Markdown models write that used to break the message: prices with `$`,
 * documents for copying, lists, tables, HTML tags. The same cases are
 * checked by `markdown-corpus.test.tsx`; here they are looked at in every
 * color scheme, mode, message variant and color.
 */
export const MarkdownCorpus: StoryObj<MarkdownCorpusArgs> = {
  render: (args) => <MarkdownCorpusView {...args} />,
  args: {
    scheme: 'standard',
    mode: 'dark',
    variant: 'assistant',
    color: 'default',
    caseId: 'all',
    width: 820,
  },
  argTypes: {
    scheme: { control: 'select', options: ColorSchemeNamesArray },
    mode: { control: 'inline-radio', options: ['dark', 'light'] },
    variant: { control: 'inline-radio', options: ['assistant', 'user'] },
    color: { control: 'select', options: ['default', 'green', 'purple'] },
    caseId: {
      control: 'select',
      options: ['all', ...MARKDOWN_CORPUS.map(({ id }) => id)],
    },
  },
};

export default {
  title: 'Components/Message/Markdown corpus',
} satisfies Meta<MarkdownCorpusArgs>;
