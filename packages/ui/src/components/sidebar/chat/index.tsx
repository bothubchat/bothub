import { useDraggable } from '@dnd-kit/core';
import { useSidebarEdit } from '../context';
import { isInCollapsedSidebar } from '../collapsed';
import { Tooltip, TooltipConsumer } from '@/ui/components/tooltip';
import { Typography } from '@/ui/components/typography';
import { IconProvider } from '@/ui/components/icon';
import { CheckCircleIcon, DragDotIcon, SidebarChatIcon } from '@/ui/icons';
import { SidebarChatSkeleton } from './skeleton';
import { activeRowClassName, sidebarChatClasses } from './class-names';

export interface SidebarChatDefaultProps
  extends React.HTMLAttributes<HTMLDivElement | HTMLButtonElement> {
  name: string;
  icon?: React.ReactNode;
  active?: boolean;
  actions?: React.ReactNode;
  id: string;
  checkbox?: React.ReactNode;
  promtQueue?: boolean;
  progress?: {
    max?: number;
    value?: number;
  };
  skeleton?: boolean;
  isDefault?: boolean;
  onToggleCheckbox?: () => unknown;
  dragAriaLabel?: string;
  progressAriaLabel?: string;
}

type ProgressStyle = React.CSSProperties & {
  '--sidebar-chat-progress': string;
};

// What a styled() wrapper passes on besides the props of a row: with
// `forwardedAs` it picks the element as `as`, like it did when the row was a
// styled component. `forwardedAs` and `theme` never reached the DOM.
type SidebarChatElementProps = React.HTMLAttributes<HTMLElement> & {
  forwardedAs?: unknown;
  theme?: unknown;
};

const defaultIcon = <SidebarChatIcon />;

const isTruncated = (element: Element) =>
  element.scrollWidth > element.clientWidth;

/**
 * A chat in the sidebar. It doesn't read whether the sidebar is collapsed:
 * the collapsed look comes from CSS, so collapsing neither remounts nor
 * re-renders the rows. Styled with an SCSS module.
 */
export const SidebarChat: React.FC<SidebarChatDefaultProps> = ({
  id,
  name,
  icon,
  active,
  actions,
  checkbox,
  promtQueue,
  progress,
  skeleton,
  dragAriaLabel,
  progressAriaLabel,
  onMouseEnter,
  onMouseLeave,
  className,
  as: Component = 'div',
  ...props
}: SidebarChatDefaultProps & { as?: React.ElementType }) => {
  const { isEdit } = useSidebarEdit();
  const { attributes, listeners, setNodeRef } = useDraggable({
    disabled: !isEdit || skeleton,
    id: skeleton ? 'skeleton' : id,
    data: {
      type: 'chat',
    },
  });

  if (skeleton) {
    return <SidebarChatSkeleton />;
  }

  const elementProps: SidebarChatElementProps = props;
  delete elementProps.forwardedAs;
  delete elementProps.theme;
  const rowClassName = active ? activeRowClassName : sidebarChatClasses.root;
  const chatIcon = icon || defaultIcon;
  const hasProgress =
    !!promtQueue &&
    typeof progress?.max === 'number' &&
    typeof progress?.value === 'number';
  const progressMax = hasProgress ? (progress?.max ?? 0) : 0;
  const progressValue = hasProgress ? (progress?.value ?? 0) : 0;
  const percent =
    progressMax > 0 ? Math.round((progressValue / progressMax) * 100) : 0;
  const isProgressDone = progressMax > 0 && progressValue === progressMax;

  return (
    <Tooltip
      label={name}
      placement="center-right"
      align="center"
    >
      <TooltipConsumer>
        {(rowTooltip) => (
          <Component
            {...elementProps}
            className={
              className ? `${rowClassName} ${className}` : rowClassName
            }
            aria-current={active ? 'page' : undefined}
            onMouseEnter={(event: React.MouseEvent<HTMLDivElement>) => {
              onMouseEnter?.(event);
              // The icon of a collapsed row needs the name next to it
              if (isInCollapsedSidebar(event.currentTarget)) {
                rowTooltip.handleTooltipMouseEnter(event);
              }
            }}
            onMouseLeave={(event: React.MouseEvent<HTMLDivElement>) => {
              onMouseLeave?.(event);
              rowTooltip.handleTooltipMouseLeave(event);
            }}
          >
            <div
              className={sidebarChatClasses.row}
              ref={setNodeRef}
            >
              {isEdit ? (
                <div
                  className={sidebarChatClasses['drag-handle']}
                  {...attributes}
                  {...listeners}
                  aria-label={dragAriaLabel}
                >
                  <IconProvider size={18}>
                    <span className={sidebarChatClasses['drag-icon']}>
                      <DragDotIcon />
                    </span>
                    <div className={sidebarChatClasses['collapsed-only']}>
                      {chatIcon}
                    </div>
                  </IconProvider>
                  <Typography
                    className={sidebarChatClasses.name}
                    variant="body-m-medium"
                    component="p"
                  >
                    {name}
                  </Typography>
                </div>
              ) : (
                <>
                  <IconProvider size={18}>
                    {promtQueue ? (
                      <>
                        <div className={sidebarChatClasses['open-only']}>
                          {progressMax > 0 && !isProgressDone && (
                            <Typography
                              variant="body-s-medium"
                              component="p"
                            >
                              {percent}%
                            </Typography>
                          )}
                          {isProgressDone && <CheckCircleIcon />}
                        </div>
                        <div className={sidebarChatClasses['collapsed-only']}>
                          {chatIcon}
                        </div>
                      </>
                    ) : (
                      chatIcon
                    )}
                  </IconProvider>
                  <Tooltip
                    label={name}
                    placement="top"
                    align="center"
                  >
                    <TooltipConsumer>
                      {(nameTooltip) => (
                        <Typography
                          className={sidebarChatClasses.name}
                          variant="body-m-medium"
                          component="p"
                          onPointerEnter={(event) => {
                            // Only a cut off name needs a tooltip
                            if (
                              isTruncated(event.currentTarget) &&
                              !isInCollapsedSidebar(event.currentTarget)
                            ) {
                              nameTooltip.handleTooltipMouseEnter(event);
                            }
                          }}
                          onPointerLeave={nameTooltip.handleTooltipMouseLeave}
                        >
                          {name}
                        </Typography>
                      )}
                    </TooltipConsumer>
                  </Tooltip>
                  <div className={sidebarChatClasses['open-only']}>
                    {actions}
                  </div>
                </>
              )}
              {isEdit && (
                <div className={sidebarChatClasses['open-only']}>
                  {checkbox}
                </div>
              )}
            </div>
            {hasProgress && (
              <div
                className={sidebarChatClasses.progress}
                style={
                  {
                    '--sidebar-chat-progress': `${percent}%`,
                  } as ProgressStyle
                }
                aria-label={progressAriaLabel}
              />
            )}
          </Component>
        )}
      </TooltipConsumer>
    </Tooltip>
  );
};
