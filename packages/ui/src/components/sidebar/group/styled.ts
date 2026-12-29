import { styled } from 'styled-components';
import {
  getSidebarGroupsListClassName,
  sidebarGroupClasses,
} from './class-names';

/**
 * The list of the groups and the chats of a sidebar. Without
 * `$isSidebarOpen` follows the sidebar by itself, so the list doesn't have to
 * re-render when the sidebar collapses. A thin styled wrapper that adds the
 * classes of `styles.module.scss` and no rules of its own: its component id
 * is its class (`bh-sidebar-group__groups-list`), so `${SidebarGroupsList}`
 * in a styled component selects it. Called without a template literal, so
 * that babel-plugin-styled-components doesn't replace the id.
 */
export const SidebarGroupsList = styled.div
  .attrs<{ $isSidebarOpen?: boolean }>(({ $isSidebarOpen }) => ({
    className: getSidebarGroupsListClassName($isSidebarOpen),
  }))
  .withConfig({ componentId: sidebarGroupClasses['groups-list'] })({});
