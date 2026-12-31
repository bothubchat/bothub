import React, { useMemo } from 'react';
import {
  createSharedContext,
  useSharedContext,
} from '@/ui/utils/server-context';

export interface TooltipContextValue {
  handleTooltipMouseEnter: React.MouseEventHandler<Element>;
  handleTooltipMouseLeave: React.MouseEventHandler<Element>;
  handleTooltipPointerMove: React.PointerEventHandler<Element>;
}

export const TooltipContext = createSharedContext<TooltipContextValue>({
  handleTooltipMouseEnter: () => {},
  handleTooltipMouseLeave: () => {},
  handleTooltipPointerMove: () => {},
});

export const TooltipProvider: React.FC<
  TooltipContextValue & React.PropsWithChildren
> = ({
  children,
  handleTooltipMouseEnter,
  handleTooltipMouseLeave,
  handleTooltipPointerMove,
}) => {
  const value = useMemo<TooltipContextValue>(
    () => ({
      handleTooltipMouseEnter,
      handleTooltipMouseLeave,
      handleTooltipPointerMove,
    }),
    [
      handleTooltipMouseEnter,
      handleTooltipMouseLeave,
      handleTooltipPointerMove,
    ],
  );

  return (
    <TooltipContext.Provider value={value}>{children}</TooltipContext.Provider>
  );
};

export const TooltipConsumer = TooltipContext.Consumer;

export const useTooltip = () => useSharedContext(TooltipContext);
