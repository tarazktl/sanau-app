"use client";
import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { RelayLogsHistory } from "@/features/rele-logs-history/rele-logs-history.ui";

import { HeaderTitle, TReactFC } from "@/shared";
import { Group } from "@mantine/core";

export const RelayLogsHistoryPanel: TReactFC = () => {
  return (
    <>
      <AdminLayoutHeaderPortal>
        <Group justify="space-between">
          <HeaderTitle title="Реле нагрузки" />
        </Group>
      </AdminLayoutHeaderPortal>
      <RelayLogsHistory />
    </>
  );
};
