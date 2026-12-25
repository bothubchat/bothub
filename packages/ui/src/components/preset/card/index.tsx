import React from 'react';
import { Skeleton } from '@/ui/components/skeleton';
import { Badge } from '@/ui/components/badge';
import { Typography } from '@/ui/components/typography';
import { Tooltip, TooltipConsumer } from '@/ui/components/tooltip';
import { LoaderCircularGradientIcon } from '@/ui/icons/loader-circular-gradient';
import {
  getPresetCardClassName,
  getPresetCardDescriptionClassName,
  getPresetCardLineClassName,
  getPresetCardLineStyle,
  presetCardClasses as classes,
} from './class-names';

export interface PresetCardProps {
  className?: string;
  name?: React.ReactNode;
  color?: string;
  actions?: React.ReactNode;
  description?: React.ReactNode;
  categories?: React.ReactNode;
  skeleton?: boolean;
  loading?: boolean;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
}

const loader = <LoaderCircularGradientIcon size={18} />;

const skeletonLineClassName = getPresetCardLineClassName(true);
const lineClassName = getPresetCardLineClassName(false);
const skeletonDescriptionClassName = getPresetCardDescriptionClassName(true);

/** A card of a preset. Styled with an SCSS module. */
export const PresetCard: React.FC<PresetCardProps> = ({
  className,
  name,
  color,
  actions,
  description,
  categories,
  skeleton = false,
  loading = false,
  onClick,
}) => {
  const classNames = getPresetCardClassName(skeleton, loading);

  return (
    <div
      className={className ? `${classNames} ${className}` : classNames}
      onClick={onClick}
    >
      <div className={classes.content}>
        {!skeleton && (
          <div
            className={lineClassName}
            style={getPresetCardLineStyle(color)}
          />
        )}
        {skeleton && (
          <Skeleton
            variant="rectangular"
            className={skeletonLineClassName}
          />
        )}
        <div className={classes.main}>
          <div className={classes.top}>
            <div className={classes['name-actions']}>
              {skeleton && (
                <Typography
                  variant="body-m-semibold"
                  component="span"
                >
                  <Skeleton width={220} />
                </Typography>
              )}
              {!skeleton && (
                <>
                  {typeof name === 'string' && (
                    <Tooltip
                      label={name}
                      placement="top-left"
                      disabled={name.length <= 84}
                    >
                      <TooltipConsumer>
                        {({
                          handleTooltipMouseEnter,
                          handleTooltipMouseLeave,
                        }) => (
                          <Typography
                            variant="body-m-semibold"
                            component="span"
                            onMouseEnter={handleTooltipMouseEnter}
                            onMouseLeave={handleTooltipMouseLeave}
                          >
                            {name.slice(0, 84)}
                            {name.length > 84 && '...'}
                          </Typography>
                        )}
                      </TooltipConsumer>
                    </Tooltip>
                  )}
                  {typeof name !== 'string' && name}
                </>
              )}
              {loading && loader}
              {!loading && actions}
            </div>
            {skeleton && (
              <Typography
                variant="body-m-regular"
                className={skeletonDescriptionClassName}
              >
                <Skeleton width={260} />
                <Skeleton width={180} />
              </Typography>
            )}
            {!skeleton && (
              <>
                {typeof description === 'string' && (
                  <Tooltip
                    label={description}
                    placement="top-left"
                    disabled={description.length <= 128}
                  >
                    <TooltipConsumer>
                      {({
                        handleTooltipMouseEnter,
                        handleTooltipMouseLeave,
                      }) => (
                        <Typography
                          variant="body-m-regular"
                          className={classes.description}
                          onMouseEnter={handleTooltipMouseEnter}
                          onMouseLeave={handleTooltipMouseLeave}
                        >
                          {description.slice(0, 128)}
                          {description.length > 128 && '...'}
                        </Typography>
                      )}
                    </TooltipConsumer>
                  </Tooltip>
                )}
                {typeof description !== 'string' && description}
              </>
            )}
          </div>
          {skeleton && categories && (
            <div className={classes.categories}>
              <Badge
                variant="blue"
                skeleton
                className={classes.category}
              />
              <Badge
                variant="blue"
                skeleton
                className={classes.category}
              />
              <Badge
                variant="blue"
                skeleton
                className={classes.category}
              />
            </div>
          )}
          {!skeleton && categories}
        </div>
      </div>
    </div>
  );
};

export * from './styled';
