import { styled } from 'styled-components';
import classes from './styles.module.scss';

/**
 * A grid of message images. A styled wrapper without rules of its own: they
 * are in the SCSS module, and the component id is its class, so
 * `${MessageImageGrid}` in a styled component (client) selects every grid.
 * Called without a template literal, so that babel-plugin-styled-components
 * doesn't replace the id.
 */
export const MessageImageGrid = styled.div
  .attrs({ className: classes.root })
  .withConfig({ componentId: classes.root })({});
