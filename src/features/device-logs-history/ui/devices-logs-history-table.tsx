"use client";

import { StyledDataTable, TReactFC, useQueryParam, PAGE_SIZE } from "@/shared";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";

import { useState } from "react";

import { Grid } from "@mantine/core";
import { useDefaultColumns } from "../lib/use-default-columns";
import { getSystemHistory } from "@/entities/device-logs-history/api/devices-logs-history-api";
import { TableSearchInput } from "./table-search-input";
import { useQueryState, parseAsString, parseAsInteger } from "nuqs";
export const DevicesLogsHistoryTable: TReactFC = () => {
  const columns = useDefaultColumns();
  const params = useSearchParams();

  const [sortBy, setSortBy] = useQueryState(
    "sortBy",
    parseAsString.withDefault("default")
  );
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));
  const [serialNumber, setSerialNumber] = useQueryState(
    "serialNumber",
    parseAsString.withDefault("")
  );

  const filters = {
    serialNumber,
    // action: params.get("action") || "",
    // role: params.get("role") || "",
    // from: params.get("from") || "",
    // to: params.get("to") || "",
  };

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
          <TableSearchInput
            serialNumber={serialNumber}
            onSerialNumberChange={setSerialNumber}
          />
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
