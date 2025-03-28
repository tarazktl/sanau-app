import { EmptyPage, TReactFC } from "@/shared";
import { Grid, Paper } from "@mantine/core";
import { useSearchParams } from "next/navigation";
import { match } from "ts-pattern";
import { ReadoutFilterList } from "./ui/filter-list";
import { ReadoutMeterTable } from "./ui/readout-meter-table";
import { TableSearchFilter } from "./ui/table-search-filter";
import { TableSearchInput } from "./ui/table-search-input";

export const ReadoutRightSection: TReactFC = () => {
  const searchParams = useSearchParams();
  const selectedMeterId = searchParams.get("selectedStructure");

  return (
    <Paper p="xs" h="100%" pos="relative">
      {match(selectedMeterId)
        .with(null, () => (
          <EmptyPage
            title="Выберите счетчик"
            description="Для просмотра показаний счетчика выберите его в дереве структуры"
          />
        ))
        .otherwise(() => (
          <div>
            <ReadoutFilterList />
            <Grid mb="xs">
              <Grid.Col span="auto">
                <TableSearchInput />
              </Grid.Col>
              <Grid.Col span="content">
                <TableSearchFilter />
              </Grid.Col>
            </Grid>

            <ReadoutMeterTable />
          </div>
        ))}
    </Paper>
  );
};
