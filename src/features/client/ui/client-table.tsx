"use client";
import { useQuery } from "@tanstack/react-query";
import { getClients } from "@/entities/client/api/client-api";
import { useQueryState, parseAsString, parseAsInteger } from "nuqs";
import { StyledDataTable, TReactFC, useQueryParam, PAGE_SIZE } from "@/shared";
import { useDefaultColumns } from "../lib/use-default-columns";
import { Grid } from "@mantine/core";
import { TableSearchInput } from "./table-search-input";

export const ClientTable: TReactFC = () => {
  const columns = useDefaultColumns();
  const [sortBy, setSortBy] = useQueryState(
    "sortBy",
    parseAsString.withDefault("def")
  );
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));
  const [from, setFrom] = useQueryState("from", parseAsString.withDefault(""));
  const [to, setTo] = useQueryState("to", parseAsString.withDefault(""));
  const [query, setQuery] = useQueryState(
    "query",
    parseAsString.withDefault("")
  );
  const [statuses, setStatuses] = useQueryState(
    "statuses",
    parseAsString.withDefault(JSON.stringify(["ALL"]))
  );
  const [types, setTypes] = useQueryState(
    "types",
    parseAsString.withDefault(JSON.stringify(["ALL"]))
  );
  const fromValue = from === "" ? null : from;
  const toValue = to === "" ? null : to;

  const filters = {
    from: fromValue,
    to: toValue,
    query,
    statuses: JSON.parse(statuses),
    types: JSON.parse(types),
  };

  const { data: client, isLoading } = useQuery({
    queryKey: ["clients", { page, sortBy, ...filters }],
    queryFn: () =>
      getClients({
        page: 0,
        sortBy,
        size: 10,

        ...filters,
      }),
  });

  const key = "dynamic-users-history-columns";
  const totalRecords = client?.elementsSize || 0;
  return (
    <>
      <Grid mb="xs">
        <Grid.Col span="auto">
          {" "}
          <TableSearchInput query={query} onQueryChange={setQuery} />
        </Grid.Col>
      </Grid>
      <StyledDataTable
        columns={columns}
        records={client?.data || []}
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
          `Всего страниц: ${client?.totalPage} - Текущая страница: ${page}`
        }
      />
    </>
  );
};
