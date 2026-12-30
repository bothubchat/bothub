import React, { useContext, useMemo } from 'react';
import { Button } from '@/ui/components/button';
import { IconProvider } from '@/ui/components/icon';
import { Tooltip, TooltipConsumer } from '@/ui/components/tooltip';
import { EditIcon } from '@/ui/icons/edit';
import { HappyRobotIcon } from '@/ui/icons/happy-robot';
import { TrashIcon } from '@/ui/icons/trash';
import {
  Theme,
  themeVariableName,
  useTheme,
  withThemeTokens,
} from '@/ui/theme';
import { NestedThemeStyleContext } from '@/ui/theme/nested';
import { getPreviewStyle } from './preview-style';
import classes from './styles.module.scss';

const activeOutlineClassName = `${classes.outline} ${classes['outline-active']}`;
const inactiveOutlineClassName = `${classes.outline} ${classes['outline-inactive']}`;

// Of the previewed theme, like every variable the preview reads.
const robotFill = `var(${themeVariableName('tokens.accentAdaptive')})`;

// One element each: the memoized Button doesn't render again with its parent.
const editIcon = <EditIcon />;
const trashIcon = <TrashIcon />;

export type ThemeButtonEventHandler = () => unknown;

export interface ThemeButtonProps {
  theme: Pick<Theme, 'colors' | 'mode'>;
  active?: boolean;
  hasActions?: boolean;
  editTooltipText?: string | null;
  resetTooltipText?: string | null;
  onClick: ThemeButtonEventHandler;
  onEdit?: ThemeButtonEventHandler;
  onDelete?: ThemeButtonEventHandler;
}

/**
 * A button that previews `theme`: it, its actions and their tooltips have the
 * colors of that theme. The root sets the CSS variables they read, the
 * portal of the tooltips repeats them (`NestedThemeScope`).
 */
export const ThemeButton: React.FC<ThemeButtonProps> = React.memo(
  ({
    theme,
    active,
    hasActions,
    editTooltipText,
    resetTooltipText,
    onClick,
    onEdit,
    onDelete,
  }) => {
    const currentTheme = useTheme();
    const outerThemeStyle = useContext(NestedThemeStyleContext);
    // The preview has its own colors, so its tokens are computed from them.
    const previewStyle = useMemo(
      () => getPreviewStyle(withThemeTokens({ ...currentTheme, ...theme })),
      [currentTheme, theme],
    );
    const portalThemeStyle = useMemo<React.CSSProperties>(
      () => ({ ...outerThemeStyle, display: 'contents', ...previewStyle }),
      [outerThemeStyle, previewStyle],
    );

    return (
      <div
        className={classes.root}
        style={previewStyle}
      >
        <div
          className={active ? activeOutlineClassName : inactiveOutlineClassName}
        >
          {/* eslint-disable-next-line react/button-has-type -- has no type: inside a form it submits */}
          <button
            className={classes.button}
            onClick={onClick}
          >
            <div className={classes.icon}>
              <IconProvider
                fill={robotFill}
                size={28}
              >
                <HappyRobotIcon />
              </IconProvider>
            </div>
          </button>
        </div>
        {hasActions && (
          <NestedThemeStyleContext.Provider value={portalThemeStyle}>
            <div className={classes.actions}>
              <Tooltip
                variant="primary"
                placement="center-right"
                label={editTooltipText}
              >
                <TooltipConsumer>
                  {({ handleTooltipMouseEnter, handleTooltipMouseLeave }) => (
                    <Button
                      variant="text"
                      onClick={onEdit}
                      onMouseEnter={handleTooltipMouseEnter}
                      onMouseLeave={handleTooltipMouseLeave}
                    >
                      {editIcon}
                    </Button>
                  )}
                </TooltipConsumer>
              </Tooltip>
              <Tooltip
                variant="primary"
                placement="center-right"
                label={resetTooltipText}
              >
                <TooltipConsumer>
                  {({ handleTooltipMouseEnter, handleTooltipMouseLeave }) => (
                    <Button
                      variant="text"
                      onClick={onDelete}
                      onMouseEnter={handleTooltipMouseEnter}
                      onMouseLeave={handleTooltipMouseLeave}
                    >
                      {trashIcon}
                    </Button>
                  )}
                </TooltipConsumer>
              </Tooltip>
            </div>
          </NestedThemeStyleContext.Provider>
        )}
      </div>
    );
  },
);
