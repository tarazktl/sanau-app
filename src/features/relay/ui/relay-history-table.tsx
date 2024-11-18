"use client";

import { getRelayHistory } from "@/entities/relay-history/api/relay-history-api";
import { StyledDataTable, TReactFC } from "@/shared";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useDefaultColumns } from "../lib/use-default-columns";

export const RelayHistoryTable: TReactFC = () => {
  const columns = useDefaultColumns();
  const { data: relayHistory, isLoading } = useQuery({
    queryKey: ["relay-history"],
    queryFn: getRelayHistory,
  });

  const { meterType } = useParams();
  const key = `dynamic-${meterType}-columns`;

  console.log("Columns:", columns);
  console.log("RelayHistory:", relayHistory);

  return (
    <StyledDataTable
      columns={columns}
      records={relayHistory || []} // Данные таблицы
      borderRadius="xs"
      style={{
        height: "calc(100vh - 290px)",
      }}
      withBorder
      recordsPerPage={10}
      fetching={isLoading}
      highlightOnHover
      storeColumnsKey={key}
    />
  );
};
