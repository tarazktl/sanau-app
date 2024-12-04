"use client";

import { getUsersHistory } from "@/entities/users-logs-history/api/users-logs-history-api";
import { StyledDataTable, TReactFC, useQueryParam } from "@/shared";
import { useQuery } from "@tanstack/react-query";
import { parseAsInteger, useQueryState } from "nuqs";
import { useDefaultColumns } from "../lib/use-default-columns";

export const UsersLogsHistoryTable: TReactFC = () => {
  const columns = useDefaultColumns();

  const searchText = useQueryParam("search") || "";
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(0));
  const sortBy = useQueryParam("sortBy") || "default";
  const pageSize = 20;

  const { data: usersHistory, isLoading } = useQuery({
    queryKey: ["relay-history-logs", { page, sortBy, pageSize }],
    queryFn: () =>
      getUsersHistory({
        page,
        pageSize,
        sortBy,
      }),
  });

  console.log();

  const key = "dynamic-users-history-columns";

  return (
    <StyledDataTable
      columns={columns}
      records={usersHistory?.data ?? []}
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
