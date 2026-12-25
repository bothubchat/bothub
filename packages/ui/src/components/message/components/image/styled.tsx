import { styled } from 'styled-components';
import { Image } from '@/ui/components/image';
import { Skeleton } from '@/ui/components/skeleton';
import {
  getMessageImageNativeClassName,
  getMessageImageSkeletonSize,
  messageImageClasses as classes,
} from './class-names';

// MessageImage renders plain elements with the classes of
// `styles.module.scss`. The styled parts below add those classes and no
// rules of their own, and their component ids are the classes, so
// `${MessageImageStyled}` in a styled component (client's chat) selects
// every MessageImage. Called without a template literal, so that
// babel-plugin-styled-components doesn't replace the ids.

/** The frame of a MessageImage. */
export const MessageImageStyled = styled.div
  .attrs({ className: classes.root })
  .withConfig({ componentId: classes.root })({});

export interface MessageImageSkeletonProps {
  $width: number;
  $height: number;
}

/** @deprecated Use `MessageImage`. */
export const MessageImageSkeleton = styled(Skeleton)
  .attrs<MessageImageSkeletonProps>(({ $width, $height }) => ({
    className: classes.skeleton,
    width: getMessageImageSkeletonSize('width', $width),
    height: getMessageImageSkeletonSize('height', $height),
  }))
  .withConfig({ componentId: classes.skeleton })({});

export interface MessageImageNativeProps {
  $clickable: boolean;
  $progress: boolean;
  $loading: boolean;
}

/** @deprecated Use `MessageImage`. */
export const MessageImageNative = styled(Image)
  .attrs<MessageImageNativeProps>(({ $clickable, $progress, $loading }) => ({
    className: getMessageImageNativeClassName($loading, $clickable, $progress),
  }))
  .withConfig({ componentId: classes.native })({});
