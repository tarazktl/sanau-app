"use client";

import { getRelayHistory } from "@/entities/relay-history/api/relay-history-api";
import { StyledDataTable, TReactFC } from "@/shared";
import { useQuery } from "@tanstack/react-query";
import { useDefaultColumns } from "../lib/use-default-columns";
import { IRelayHistory } from "@/entities/relay-history/types/relay-history-types";

export const RelayHistoryTable: TReactFC = () => {
  const columns = useDefaultColumns();
  const { data: relayHistory, isLoading } = useQuery({
    queryKey: ["relay-history"],
    queryFn: getRelayHistory,
  });

  const handleRowClick = (record: any) => {
    if (record?.record?.id) {
      console.log(`Record ID: ${record?.record?.id}`);
    } else {
      console.log("No ID found for clicked row");
    }
  };

  const key = "dynamic-relay-columns";

  return (
    <StyledDataTable
      columns={columns}
      records={relayHistory ?? []}
      borderRadius="xs"
      style={{
        height: "calc(100vh - 290px)",
      }}
      withBorder
      recordsPerPage={10}
      fetching={isLoading}
      highlightOnHover
      storeColumnsKey={key}
      onRowClick={handleRowClick}
    />
  );
};
