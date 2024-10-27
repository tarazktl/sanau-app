import { IOperator } from "@/entities/operator";
import { getOperators } from "@/entities/operator/api/operator-api";
import { StyledDataTable, TReactFC, useQueryParam } from "@/shared";
import { useQuery } from "@tanstack/react-query";
import { DataTableRowClickHandler } from "mantine-datatable";
import { useRouter } from "next/router";
import { useGetOperatorColumns } from "./lib/use-get-opeator-columns";

export const OperatorListTable: TReactFC = () => {
  const { push } = useRouter();

  const searchText = useQueryParam("search") || "";

  const { data, isLoading } = useQuery({
    queryKey: ["operators"],
    queryFn: () => getOperators({ query: searchText,
      page: 0,
      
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
      records={data}
      onRowClick={handleRowClick}
    />
  );
};
