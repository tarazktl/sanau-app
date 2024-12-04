"use client";

import { getReleLogsHistory } from "@/entities/rele-logs-history/api/rele-logs-history-api";
import { StyledDataTable, TReactFC } from "@/shared";
import { useQuery } from "@tanstack/react-query";
import { useDefaultColumns } from "../lib/use-default-columns";

export const ReleLogsHistoryTable: TReactFC = () => {
  const columns = useDefaultColumns();
  const { data: releLogsHistory, isLoading } = useQuery({
    queryKey: ["relay-history-logs"],
    queryFn: getReleLogsHistory,
  });

  const key = "dynamic-relay-history-columns";

  return (
    <StyledDataTable
      columns={columns}
      records={releLogsHistory ?? []}
      borderRadius="xs"
      style={{
        height: "calc(100vh - 200px)",
      }}
      withBorder
      recordsPerPage={10}
      fetching={isLoading}
      highlightOnHover
      storeColumnsKey={key}
    />
  );
};
