"use client";
import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { DevicesLogsHistory } from "@/features/device-logs-history/devices-logs-history.ui";
import { UsersLogsHistory } from "@/features/users-logs-history/users-logs-history.ui";

import { HeaderTitle, TReactFC } from "@/shared";
import { Group } from "@mantine/core";

export const DevicesLogsHistoryPanel: TReactFC = () => {
  return (
    <>
      <AdminLayoutHeaderPortal>
        <Group justify="space-between">
          <HeaderTitle title="Логи по системе и устройствам" />
        </Group>
      </AdminLayoutHeaderPortal>

      <DevicesLogsHistory />
    </>
  );
};
