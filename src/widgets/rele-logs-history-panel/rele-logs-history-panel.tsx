"use client";
import { AdminLayoutHeaderPortal } from "@/entities/admin-layout";
import { getRelayHistory } from "@/entities/relay-history/api/relay-history-api";
import { getReleLogsHistory } from "@/entities/rele-logs-history/api/rele-logs-history-api";
import { HeaderTitle, TReactFC } from "@/shared";
import { Group } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";

export const ReleLogsHistoryPanel: TReactFC = () => {
  const { data: relayHistory, isLoading } = useQuery({
    queryKey: ["relay-history-logs"],
    queryFn: getReleLogsHistory,
  });
  console.log(relayHistory);
  return (
    <>
      <AdminLayoutHeaderPortal>
        <Group justify="space-between">
          <HeaderTitle title="Реле нагрузки" />
        </Group>
      </AdminLayoutHeaderPortal>
    </>
  );
};
