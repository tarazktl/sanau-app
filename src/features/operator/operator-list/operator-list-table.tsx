"use client";

import { IOperator } from "@/entities/operator";
import { getOperators } from "@/entities/operator/api/operator-api";
import { PAGE_SIZE, StyledDataTable, TReactFC, useQueryParam } from "@/shared";
import { useQuery } from "@tanstack/react-query";
import { DataTableRowClickHandler } from "mantine-datatable";
import { useGetOperatorColumns } from "./lib/use-get-opeator-columns";
import { parseAsInteger, useQueryState } from "nuqs";
import { useRouter } from "next/navigation";

export const OperatorListTable: TReactFC = () => {
  const { push } = useRouter();
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(0));

  const searchText = useQueryParam("search") || "";

  const { data, isLoading } = useQuery({
    queryKey: ["operators"],
    queryFn: () =>
      getOperators({
        query: searchText,
        page: 0,
        status: [],
        createFrom: null,
        createTo: null,
        privileges: [],
      }),
  });

  const columns = useGetOperatorColumns();

  const handleRowClick = ({ record }: { record: IOperator }) => {
    push(`/operators/${record.id}`);
  };

  return (
    <StyledDataTable
      fetching={isLoading}
      columns={columns}
      recordsPerPage={PAGE_SIZE}
      records={data?.data ?? []}
      onRowClick={handleRowClick}
      page={page}
      onPageChange={(page) => setPage(page)}
    />
  );
};
