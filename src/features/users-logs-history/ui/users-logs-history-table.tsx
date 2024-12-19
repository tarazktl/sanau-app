"use client";

import { getUsersHistory } from "@/entities/users-logs-history/api/users-logs-history-api";
import { StyledDataTable, TReactFC, useQueryParam, PAGE_SIZE } from "@/shared";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useDefaultColumns } from "../lib/use-default-columns";
import { useEffect, useState } from "react";
import { TableSearchInput } from "./table-search-input";
import { Grid } from "@mantine/core";
import { useQueryState, parseAsString, parseAsInteger } from "nuqs";

export const UsersLogsHistoryTable: TReactFC = () => {
  const columns = useDefaultColumns();
  const params = useSearchParams();

  const [sortBy, setSortBy] = useQueryState(
    "sortBy",
    parseAsString.withDefault("default")
  );
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));
  const [fullName, setFullName] = useQueryState(
    "fullName",
    parseAsString.withDefault("")
  );

  const filters = {
    fullName,
    // action: params.get("action") || "",
    // role: params.get("role") || "",
    // from: params.get("from") || "",
    // to: params.get("to") || "",
  };

  // const [page, setPage] = useState(pageFromQuery ? Number(pageFromQuery) : 1);

  const { data: usersHistory, isLoading } = useQuery({
    queryKey: ["users-logs-history", { page, sortBy, ...filters }],
    queryFn: () =>
      getUsersHistory({
        page,
        pageSize: PAGE_SIZE,
        sortBy,
        ...filters,
      }),
  });

  const totalRecords = usersHistory?.elementsSize || 0;

  const key = "dynamic-users-history-columns";

  return (
    <>
      <Grid mb="xs">
        <Grid.Col span="auto">
          {" "}
          <TableSearchInput
            fullName={fullName}
            onFullNameChange={setFullName}
          />
        </Grid.Col>
      </Grid>
      <StyledDataTable
        columns={columns}
        records={usersHistory?.data || []}
        borderRadius="xs"
        style={{
          height: "calc(100vh - 200px)",
        }}
        withBorder
        fetching={isLoading}
        highlightOnHover
        storeColumnsKey={key}
        page={page}
        setPage={setPage}
        onPageChange={(p) => setPage(p)}
        recordsPerPage={PAGE_SIZE}
        totalRecords={totalRecords}
        paginationText={() =>
          `Всего страниц: ${usersHistory?.totalPage} - Текущая страница: ${page}`
        }
      />
    </>
  );
};
