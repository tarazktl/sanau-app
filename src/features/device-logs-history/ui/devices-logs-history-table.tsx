"use client";

import { StyledDataTable, TReactFC, useQueryParam, PAGE_SIZE } from "@/shared";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";

import { useEffect, useState } from "react";
// import { TableSearchInput } from "./table-search-input";
import { Grid } from "@mantine/core";
import { useDefaultColumns } from "../lib/use-default-columns";
import { getSystemHistory } from "@/entities/device-logs-history/api/devices-logs-history-api";
import { TableSearchInput } from "./table-search-input";

export const DevicesLogsHistoryTable: TReactFC = () => {
  const columns = useDefaultColumns();
  const params = useSearchParams();

  const searchText = params.get("search") || "";
  const sortBy = params.get("sortBy") || "default";
  const pageFromQuery = params.get("page") || 1;

  const filters = {
    fullName: params.get("serialNumber") || "",
    // action: params.get("action") || "",
    // role: params.get("role") || "",
    // from: params.get("from") || "",
    // to: params.get("to") || "",
  };

  const [page, setPage] = useState(pageFromQuery ? Number(pageFromQuery) : 1);

  const { data: devicesHistory, isLoading } = useQuery({
    queryKey: ["devices-logs-history", { page, sortBy, ...filters }],
    queryFn: () =>
      getSystemHistory({
        page,
        pageSize: PAGE_SIZE,
        sortBy,
        ...filters,
      }),
  });

  const totalRecords = devicesHistory?.elementsSize || 0;

  const key = "dynamic-devices-history-columns";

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
        records={devicesHistory?.data || []}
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
          `Всего страниц: ${devicesHistory?.totalPage} - Текущая страница: ${page}`
        }
      />
    </>
  );
};
