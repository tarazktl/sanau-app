import { StyledDataTable, TReactFC } from "@/shared";
import { TableSearchInput } from "./ui/table-search-input";
import { Box, Paper, Text } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { ACCESS_TEMPLATE_QUERY_PARAMS } from "@/shared/constants/url-query/access-template";
import { useQueryState } from "nuqs";
import { getAccessTemplates } from "@/entities/access-template/api/access-template-api";
import { useGetAccessTemplateColumns } from "./lib/use-get-access-template-columns";

export const AccessTemplate: TReactFC = () => {
  const [searchTextQuery] = useQueryState(
    ACCESS_TEMPLATE_QUERY_PARAMS.SEARCH_TEXT,
    {
      defaultValue: "",
    }
  );

  const { data, isLoading } = useQuery({
    queryKey: ["access-templates", searchTextQuery],
    queryFn: () => getAccessTemplates(searchTextQuery),
  });

  const columns = useGetAccessTemplateColumns();

  return (
    <Paper p="md">
      <Box mb="md">
        <TableSearchInput />
      </Box>

      <StyledDataTable
        style={{
          height: "calc(100vh - 190px)",
        }}
        records={data}
        fetching={isLoading}
        columns={columns}
        withBorder
        highlightOnHover
      />
    </Paper>
  );
};
