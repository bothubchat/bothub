import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import { BookmarkCard, BookmarkCardChat } from '.';
import {
  PresetCardDeleteAction,
  PresetCardEditAction,
} from '@/ui/components/preset';
import { CardActions } from '@/ui/stories/slots';

export type BookmarkCardMeta = Meta<typeof BookmarkCard>;

export type BookmarkCardStory = StoryObj<typeof BookmarkCard>;

export const Basic: BookmarkCardStory = {
  args: {
    name: 'Учёба',
    actions: (
      <CardActions>
        <PresetCardEditAction />
        <PresetCardDeleteAction />
      </CardActions>
    ),
    children: (
      <>
        <BookmarkCardChat name="Your first chat" />
        <BookmarkCardChat name="Придумать логотип" />
        <BookmarkCardChat name="Дипломная работа" />
      </>
    ),
  },
};

export const LongName: BookmarkCardStory = {
  args: {
    ...Basic.args,
    name: 'Длинное название закладки Длинное название закладки Длинное название закладки Длинное название закладки Длинное название закладки Длинное название закладки',
  },
};

export const Skeleton: BookmarkCardStory = {
  args: {
    skeleton: true,
    children: [...Array(3)].map((_, index) => (
      <BookmarkCardChat
        key={index}
        skeleton
      />
    )),
  },
};

export default {
  title: 'Components/Bookmark/Card',
  component: BookmarkCard,
  decorators: [StoryDecorator()],
} as BookmarkCardMeta;
