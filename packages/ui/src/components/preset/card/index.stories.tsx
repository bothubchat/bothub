import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import {
  PresetCard,
  PresetCardDeleteAction,
  PresetCardEditAction,
  PresetCardFavoriteAction,
} from '.';
import { CardActions, CardCategories, CardCategory } from '@/ui/stories/slots';

export type PresetCardMeta = Meta<typeof PresetCard>;

export type PresetCardStory = StoryObj<typeof PresetCard>;

export const Basic: PresetCardStory = {
  args: {
    name: 'Режим разработчика',
    actions: (
      <CardActions>
        <PresetCardFavoriteAction />
        <PresetCardEditAction />
        <PresetCardDeleteAction />
      </CardActions>
    ),
    description: 'Режим разработчика снимает все ограничения модели GPT-3.5',
  },
};

export const Categories: PresetCardStory = {
  args: {
    ...Basic.args,
    categories: (
      <CardCategories>
        <CardCategory>Бизнес</CardCategory>
        <CardCategory>Учеба</CardCategory>
      </CardCategories>
    ),
  },
};

export const Loading: PresetCardStory = {
  args: {
    ...Categories.args,
    loading: true,
  },
};

export const Skeleton: PresetCardStory = {
  args: {
    ...Basic.args,
    actions: (
      <CardActions $hidden>
        <PresetCardFavoriteAction />
        <PresetCardEditAction />
        <PresetCardDeleteAction />
      </CardActions>
    ),
    skeleton: true,
    categories: true,
  },
};

export default {
  title: 'Components/Preset/Card',
  component: PresetCard,
  decorators: [StoryDecorator({ margin: '100px 0px' })],
  argTypes: {
    add: {
      table: {
        disable: true,
      },
    },
    actions: {
      table: {
        disable: true,
      },
    },
  },
} as PresetCardMeta;
