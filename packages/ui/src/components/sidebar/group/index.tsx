import { useCallback, useEffect, useRef, useState } from 'react';
import { animated, useTransition } from '@react-spring/web';
import { useDroppable } from '@dnd-kit/core';
import {
  getSidebarGroupArrowClassName,
  getSidebarGroupClassName,
  getSidebarGroupHeadClassName,
  sidebarGroupClasses,
} from './class-names';
import { useSidebar } from '../context';
import {
  ArrowDownIcon,
  FolderIcon,
  LoaderCircularGradientIcon,
} from '@/ui/icons';
import { SidebarGroupSkeleton } from './skeleton';
import { Tooltip, TooltipConsumer } from '@/ui/components/tooltip';
import { Typography } from '@/ui/components/typography';

export interface SidebarGroupDefaultProps {
  name: string;
  skeleton?: false;
  loading?: boolean;
  color?: string;
  id: string;
  actions?: React.ReactNode;
  checkbox?: React.ReactNode;
  open?: boolean;
  active?: boolean;
  onHandleOpen?: React.Dispatch<React.SetStateAction<boolean>>;
}

export interface SidebarGroupSkeletonProps {
  skeleton: true;
  open?: boolean;
  onHandleOpen?: React.Dispatch<React.SetStateAction<boolean>>;
}

export type SidebarGroupProps = (
  | SidebarGroupDefaultProps
  | SidebarGroupSkeletonProps
) &
  React.PropsWithChildren;

/**
 * A group of chats in the sidebar that opens and closes, a drop target of the
 * chats dragged in the edit mode. Styled with an SCSS module.
 */
export const SidebarGroup: React.FC<SidebarGroupProps> = ({
  children,
  ...props
}) => {
  const [open, setOpen] =
    typeof props.open === 'boolean'
      ? [props.open, props.onHandleOpen]
      : useState<boolean>(false);
  const {
    isOpen: sidebarOpen,
    isEdit,
    setIsOpen: setSidebarOpen,
  } = useSidebar();
  const [showTooltip, setShowTooltip] = useState(false);
  const ref = useRef<HTMLParagraphElement>(null);
  const { setNodeRef, isOver } = useDroppable({
    id: props.skeleton ? 'skeleton' : props.id,
    data: {
      accepts: ['chat'],
      type: 'group',
    },
  });
  const listTransition = useTransition(open, {
    from: { opacity: 0, scale: 0.8 },
    enter: { opacity: 1, scale: 1 },
    leave: { opacity: 0, scale: 0.8 },
    config: { duration: 100 },
  });

  const handleOpen = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!open && !sidebarOpen) {
        setOpen?.(true);
        setSidebarOpen(true);
      } else {
        setOpen?.(!open);
      }
    },
    [open],
  );

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      if (ref.current && ref.current.scrollWidth > ref.current.clientWidth) {
        setShowTooltip(true);
      } else {
        setShowTooltip(false);
      }
    });

    if (ref.current && ref.current.scrollWidth > ref.current.clientWidth) {
      observer.observe(ref.current);
    }

    return () => {
      if (ref.current) {
        observer.unobserve(ref.current);
      }
    };
  }, []);

  if (props.skeleton) {
    return <SidebarGroupSkeleton>{children}</SidebarGroupSkeleton>;
  }

  if (!sidebarOpen) {
    return (
      <div className={sidebarGroupClasses.root}>
        <Tooltip
          label={props.name}
          placement="center-right"
          align="center"
        >
          <TooltipConsumer>
            {({ handleTooltipMouseEnter, handleTooltipMouseLeave }) => (
              // eslint-disable-next-line react/button-has-type -- no type, as the styled button had
              <button
                className={sidebarGroupClasses.button}
                onMouseEnter={handleTooltipMouseEnter}
                onMouseLeave={handleTooltipMouseLeave}
                onClick={handleOpen}
              >
                <FolderIcon size={18} />
              </button>
            )}
          </TooltipConsumer>
        </Tooltip>
        {listTransition(
          (style, item) =>
            item && (
              <animated.div
                className={sidebarGroupClasses.list}
                style={style}
              >
                {children}
              </animated.div>
            ),
        )}
      </div>
    );
  }

  return (
    <div
      id={props.id}
      ref={setNodeRef}
      className={getSidebarGroupClassName(isOver)}
    >
      <div
        className={getSidebarGroupHeadClassName(props.active)}
        onClick={handleOpen}
      >
        {props.loading ? (
          <LoaderCircularGradientIcon size={18} />
        ) : (
          <FolderIcon
            size={18}
            {...(props.color && { fill: props.color })}
          />
        )}
        <Tooltip
          label={props.name}
          placement="top"
          align="center"
          disabled={!showTooltip}
        >
          <TooltipConsumer>
            {({ handleTooltipMouseEnter, handleTooltipMouseLeave }) => (
              <Typography
                className={sidebarGroupClasses.name}
                variant="body-l-medium"
                component="p"
                onPointerEnter={handleTooltipMouseEnter}
                onPointerLeave={handleTooltipMouseLeave}
                ref={ref}
              >
                {props.name}
              </Typography>
            )}
          </TooltipConsumer>
        </Tooltip>
        <ArrowDownIcon className={getSidebarGroupArrowClassName(open)} />
        {!isEdit && props.actions}
        {isEdit && props.checkbox}
      </div>
      {listTransition(
        (style, item) =>
          item && (
            <animated.div
              className={sidebarGroupClasses.list}
              style={style}
            >
              {children}
            </animated.div>
          ),
      )}
    </div>
  );
};

export { SidebarGroupsList } from './styled';
