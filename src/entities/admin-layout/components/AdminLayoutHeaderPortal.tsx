'use client';

import { Portal } from '@mantine/core';
import { TReactFC } from '@/shared';
import { ADMIN_LAYOUT_HEADER_PORTAL_ID } from '../constants';

export const AdminLayoutHeaderPortal: TReactFC = ({ children }) => {
  return (
    <Portal target={`#${ADMIN_LAYOUT_HEADER_PORTAL_ID}`}>{children}</Portal>
  );
};
