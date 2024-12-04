"use client";
import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { UsersLogsHistory } from "@/features/users-logs-history/users-logs-history.ui";

import { HeaderTitle, TReactFC } from "@/shared";
import { Group } from "@mantine/core";

export const UsersLogsHistoryPanel: TReactFC = () => {
  return (
    <>
      <AdminLayoutHeaderPortal>
        <Group justify="space-between">
          <HeaderTitle title="Логи по пользователям" />
        </Group>
      </AdminLayoutHeaderPortal>
      <UsersLogsHistory />
    </>
  );
};
