import { styled } from 'styled-components';
import {
  Imagine2Icon,
  ArticleIcon,
  TgCircleIcon,
  StarIcon,
  BlackForestLabsIcon,
  ActionChatIcon,
  ReferalIcon,
  SetchelIcon,
  PublicIcon,
  CoderIcon,
  BlogCircleIcon,
  NewsIcon,
  StarGradientIcon,
  ArrowNarrowRightIcon,
} from '@/ui/icons';
import {
  getMultiLevelMenuArrowRight45ClassName,
  multiLevelMenuClasses,
  getMultiLevelMenuSecondLevelArrowRight45ClassName,
} from './class-names';

// MultilevelMenu renders plain elements with the classes of
// `styles.module.scss`. The styled parts below are kept for apps that use
// them directly; they add those classes and no rules of their own.

/** @deprecated Use `MultilevelMenu`. */
export const MultiLevelMenuStyled = styled.nav.attrs({
  className: multiLevelMenuClasses.root,
})``;

/** @deprecated Use `MultilevelMenu`. */
export const MultiLevelMenuWrapper = styled.ul.attrs({
  className: multiLevelMenuClasses.wrapper,
})``;

const whiteIcon = { className: multiLevelMenuClasses['white-icon'] };

/** @deprecated Use `Imagine2Icon`. */
export const StartsIconMultiLevelMenu = styled(Imagine2Icon).attrs(whiteIcon)``;
/** @deprecated Use `ArticleIcon`. */
export const ArticleIconMultiLevelMenu = styled(ArticleIcon).attrs(whiteIcon)``;
/** @deprecated Use `TgCircleIcon`. */
export const TgCircleIconMultiLevelMenu = styled(TgCircleIcon).attrs(
  whiteIcon,
)``;

/** @deprecated Use `StarGradientIcon`. */
export const MultiLevelMenuStarIconElite = styled(StarGradientIcon).attrs({
  x1: '-0.0708662',
  x2: '17.9291',
  y1: '9',
  y2: '9',
  startColor: '#1C64F2',
  endColor: '#D41CF2',
  id: 'paint0_linear_10915_2302',
})``;

/** @deprecated Use `StarGradientIcon`. */
export const MultiLevelMenuStarIconDeluxe = styled(StarGradientIcon).attrs({
  x1: '0',
  x2: '18',
  y1: '9.00002',
  y2: '9.00002',
  startColor: '#5728FF',
  endColor: '#A750FF',
  id: 'paint0_linear_10915_7313',
})``;

/** @deprecated Use `StarGradientIcon`. */
export const MultiLevelMenuStarIconPremium = styled(StarGradientIcon).attrs({
  x1: '0',
  x2: '18',
  y1: '9.00002',
  y2: '9.00002',
  startColor: '#4785FF',
  endColor: '#7740F2',
  id: 'paint0_linear_10915_8101',
})``;

/** @deprecated Use `StarGradientIcon`. */
export const MultiLevelMenuStarIconBasic = styled(StarGradientIcon)``;

/** @deprecated Use `StarIcon`. */
export const MultiLevelMenuStarIconPlans = styled(StarIcon).attrs(whiteIcon)``;

/** @deprecated Use `BlackForestLabsIcon`. */
export const MultiLevelMenuFlexIcon = styled(BlackForestLabsIcon).attrs({
  className: multiLevelMenuClasses['flex-icon'],
})``;

/** @deprecated Use `ActionChatIcon`. */
export const MultiLevelMenuActionChatIcon = styled(ActionChatIcon).attrs(
  whiteIcon,
)``;

/** @deprecated Use `ReferalIcon`. */
export const MultiLevelMenuReferalIcon = styled(ReferalIcon).attrs(whiteIcon)``;
/** @deprecated Use `SetchelIcon`. */
export const MultiLevelMenuSetchelIcon = styled(SetchelIcon).attrs(whiteIcon)``;
/** @deprecated Use `CoderIcon`. */
export const MultiLevelMenuGearIcon = styled(CoderIcon).attrs(whiteIcon)``;
/** @deprecated Use `PublicIcon`. */
export const MultiLevelMenuPublicIcon = styled(PublicIcon).attrs(whiteIcon)``;
/** @deprecated Use `BlogCircleIcon`. */
export const MultiLevelMenuBlogCircleIcon = styled(BlogCircleIcon).attrs(
  whiteIcon,
)``;
/** @deprecated Use `NewsIcon`. */
export const MultiLevelMenuBlogNewsIcon = styled(NewsIcon).attrs(whiteIcon)``;

/** @deprecated Use `MultilevelMenu`. */
export const MultiLevelMenuArrowRight45 = styled(ArrowNarrowRightIcon).attrs<{
  $hidden?: boolean;
}>(({ $hidden }) => ({
  className: getMultiLevelMenuArrowRight45ClassName(!!$hidden),
}))``;

/** @deprecated Use `MultilevelMenu`. */
export const MultiLevelMenuSecondLevelArrowRight45 = styled(
  ArrowNarrowRightIcon,
).attrs<{
  $hidden?: boolean;
}>(({ $hidden }) => ({
  className: getMultiLevelMenuSecondLevelArrowRight45ClassName(!!$hidden),
}))``;
