"use client";


import { TReactFC } from "@/shared";
import { AppShell, Box } from "@mantine/core";

import classes from "./AdminLayoutHeader.module.css";
import { usePathname } from "next/navigation";
import { ADMIN_LAYOUT_HEADER_PORTAL_ID, AdminLayoutBodyContainer } from "@/entities/admin-layout";

export const AdminLayoutHeader: TReactFC = () => {
  const pathname = usePathname();

  return (
    <AppShell.Header zIndex={99} className={classes.root}>
      <AdminLayoutBodyContainer withPadding>
        <Box id={ADMIN_LAYOUT_HEADER_PORTAL_ID} key={pathname}>
          {/* Header section */}
        </Box>
      </AdminLayoutBodyContainer>
    </AppShell.Header>
  );
};
