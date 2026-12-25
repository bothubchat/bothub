import React, { forwardRef } from 'react';
import { styled } from 'styled-components';
import { Typography, TypographyProps } from '@/ui/components/typography';
import { breadcrumbsClasses as classes } from './class-names';

// Gets the final props, those of every .attrs() of the styled wrappers
// around it included (styled-components runs the attrs of an inner wrapper
// first): like the former template, it adds the link class whenever the
// item ends up rendered as an anchor.
const BreadcrumbsItemTypography = forwardRef<HTMLSpanElement, TypographyProps>(
  ({ className, ...props }, ref) => {
    const classNames =
      props.component === 'a'
        ? `${classes.item} ${classes.link}`
        : classes.item;

    return (
      <Typography
        {...props}
        ref={ref}
        className={className ? `${classNames} ${className}` : classNames}
      />
    );
  },
);

BreadcrumbsItemTypography.displayName = 'BreadcrumbsItem';

/**
 * An item of `Breadcrumbs`: a Typography `body-m-regular`, a link with a
 * hover color when rendered as `component="a"`. Its rules are in the SCSS
 * module; this styled wrapper adds no rules of its own, so apps keep
 * wrapping it with styled() and `as` keeps its meaning. Its component id is
 * the item class (`bh-breadcrumbs__item`), so `${BreadcrumbsItem}` selects
 * items. Called without a template literal, so that
 * babel-plugin-styled-components doesn't replace the id.
 */
export const BreadcrumbsItem = styled(BreadcrumbsItemTypography)
  .attrs<{ $link?: boolean }>({ variant: 'body-m-regular' })
  .withConfig({ componentId: classes.item })({});
