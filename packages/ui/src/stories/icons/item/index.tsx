import React, { useCallback } from 'react';
import {
  IconComponent,
  IconProps,
  Tooltip,
  TooltipConsumer,
} from '@/ui/components';

export interface IconItemProps extends Omit<IconProps, 'children'> {
  name: string;
  children: IconComponent;
}

export const IconItem: React.FC<IconItemProps> = ({
  name,
  children,
  ...props
}) => {
  const handleClick = useCallback(() => {
    window.navigator.clipboard.writeText(name);
    alert('Copied to clipboard');
  }, [name]);

  return (
    <Tooltip label={name}>
      <TooltipConsumer>
        {({ handleTooltipMouseEnter, handleTooltipMouseLeave }) => (
          <span
            style={{ cursor: 'pointer' }}
            onMouseEnter={handleTooltipMouseEnter}
            onMouseLeave={handleTooltipMouseLeave}
            onClick={handleClick}
          >
            {React.createElement(children, props)}
          </span>
        )}
      </TooltipConsumer>
    </Tooltip>
  );
};
