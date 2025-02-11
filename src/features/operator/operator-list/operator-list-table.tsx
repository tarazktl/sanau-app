"use client";

import { IOperator } from "@/entities/operator";
import { getOperators } from "@/entities/operator/api/operator-api";
import { PAGE_SIZE, StyledDataTable, TReactFC, useQueryParam } from "@/shared";
import { useQuery } from "@tanstack/react-query";
import { DataTableRowClickHandler } from "mantine-datatable";
import { useGetOperatorColumns } from "./lib/use-get-opeator-columns";
import { parseAsInteger, useQueryState } from "nuqs";
import { useRouter } from "next/navigation";
import { OperatorSearch } from "./ui/operator-search";
import { Space } from "@mantine/core";

export const OperatorListTable: TReactFC = () => {
  const { push } = useRouter();
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(0));

  const [searchText, setSearchText] = useQueryState("searchText", {
    defaultValue: "",
  });

  const { data, isLoading } = useQuery({
    queryKey: ["operators", searchText, page],
    queryFn: () =>
      getOperators({
        query: searchText,
        page: page,
      }),
    //enabled: searchText.length > 0,
  });

  console.log(data);

  const columns = useGetOperatorColumns();

  const handleRowClick = ({ record }: { record: IOperator }) => {
    push(`/operators/edit/${record.id}`);
  };

  return (
    <>
      <OperatorSearch />
      <Space h={10} />
      <StyledDataTable
        fetching={isLoading}
        columns={columns}
        totalRecords={data?.elementsSize ?? 0}
        recordsPerPage={PAGE_SIZE}
        records={data?.data ?? []}
        //onRowClick={handleRowClick}
        page={page + 1}
        onPageChange={(page) => setPage(page - 1)}
      />
    </>
  );
};
