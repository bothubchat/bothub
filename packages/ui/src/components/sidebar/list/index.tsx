import { PropsWithChildren } from 'react';
import { useDroppable } from '@dnd-kit/core';
import classes from './styles.module.scss';

const overClassName = `${classes.root} ${classes.over}`;

/**
 * The chats of the sidebar outside its groups, a drop target of the chats
 * dragged in the edit mode. Styled with an SCSS module.
 */
export const SidebarListChats: React.FC<
  PropsWithChildren & { id?: string }
> = ({ children, id = '' }) => {
  const { setNodeRef, isOver } = useDroppable({
    id: id || 'chats',
    data: {
      accepts: ['chat'],
      type: 'group',
    },
  });

  return (
    <div
      ref={setNodeRef}
      className={isOver ? overClassName : classes.root}
    >
      {children}
    </div>
  );
};
