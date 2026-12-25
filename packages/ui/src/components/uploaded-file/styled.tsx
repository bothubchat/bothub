import { styled } from 'styled-components';
import { Typography } from '@/ui/components/typography';
import { UploadedFileStatus } from './types';
import {
  getUploadedFileStatusChipTextClassName,
  uploadedFileClasses,
} from './class-names';

// UploadedFile renders plain elements with the classes of
// `styles.module.scss`. The status chip parts below are kept for the apps,
// which render their own `doneLabel` with them (client, nextjs-client,
// which extends the text with styled()): they add those classes and no
// rules of their own, and their component id is their class. Called without
// a template literal, so that babel-plugin-styled-components doesn't
// replace the ids. The other parts were never exported.

export const UploadedFileStatusChip = styled.div
  .attrs({ className: uploadedFileClasses['status-chip'] })
  .withConfig({ componentId: uploadedFileClasses['status-chip'] })({});

export const UploadedFileStatusChipText = styled(Typography)
  .attrs<{ $status: UploadedFileStatus }>(({ $status }) => ({
    variant: 'body-s-medium',
    className: getUploadedFileStatusChipTextClassName($status),
  }))
  .withConfig({ componentId: uploadedFileClasses['status-chip-text'] })({});
