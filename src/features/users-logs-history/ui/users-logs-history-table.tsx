"use client";

import { getUsersHistory } from "@/entities/users-logs-history/api/users-logs-history-api";
import { StyledDataTable, TReactFC, useQueryParam, PAGE_SIZE } from "@/shared";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { parseAsInteger, useQueryState } from "nuqs";
import { useDefaultColumns } from "../lib/use-default-columns";
import { useEffect, useState } from "react";
import { TableSearchInput } from "./table-search-input";
import { Grid } from "@mantine/core";

export const UsersLogsHistoryTable: TReactFC = () => {
  const columns = useDefaultColumns();
  const params = useSearchParams();

  const searchText = params.get("search") || "";
  const sortBy = params.get("sortBy") || "default";
  const pageFromQuery = params.get("page") || 1;

  const filters = {
    fullName: params.get("fullName") || "",
    // action: params.get("action") || "",
    // role: params.get("role") || "",
    // from: params.get("from") || "",
    // to: params.get("to") || "",
  };

  const [page, setPage] = useState(pageFromQuery ? Number(pageFromQuery) : 1);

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

  console.log();

  const key = "dynamic-users-history-columns";

  return (
    <>
      <Grid mb="xs">
        <Grid.Col span="auto">
          {" "}
          <TableSearchInput />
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
