"use client";

import { AppShell } from "@mantine/core";
import { TReactFC } from "@/shared";
import classes from "./AdminLayout.module.css";
import { AdminLayoutNavbar } from "./AdminLayoutNavbar";
import { AdminLayoutHeader } from "./AdminLayoutHeader";

export const AdminLayout: TReactFC = ({ children }) => {
  return (
    <AppShell
      layout="alt"
      header={{
        height: 82,
      }}
      withBorder={false}
      navbar={{ width: 260, breakpoint: "sm" }}
    >
      <AdminLayoutHeader />
      <AdminLayoutNavbar />
      <AppShell.Main className={classes.main}>{children}</AppShell.Main>
    </AppShell>
  );
};
