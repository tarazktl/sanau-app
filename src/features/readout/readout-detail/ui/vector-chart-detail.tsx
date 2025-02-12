import { StyledDataTable, TReactFC } from "@/shared";
import { VectorChart } from "./vector-chart";
import { Center, Grid, Loader, Text } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { getPieGraph } from "@/entities/readout/api/readout-api";
import { DataTableColumnGroup } from "mantine-datatable";

interface VectorChartDetailProps {
  meterId: string;
}

const powerGroupColumns = [
  {
    id: "Amperage",
    title: <Text ta="center">Ток</Text>,
    columns: [
      {
        accessor: "ia",
        title: "Фаза A",
        textAlignment: "center",
      },
      {
        accessor: "ib",
        title: "Фаза B",
        textAlignment: "center",
      },
      {
        accessor: "ic",
        title: "Фаза C",
        textAlign: "center",
      },
    ],
  },
  {
    id: "Voltage",
    title: <Text ta="center">Напряжение</Text>,
    columns: [
      {
        accessor: "ua",
        title: "Фаза A",
        textAlign: "center",
      },
      {
        accessor: "ub",
        title: "Фаза B",
        textAlign: "center",
      },
      {
        accessor: "uc",
        title: "Фаза C",
        textAlignment: "center",
      },
    ],
  },
] as DataTableColumnGroup<any>[];

export const VectorChartDetail: TReactFC<VectorChartDetailProps> = ({
  meterId,
}) => {
  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["pie-graph", meterId],
    queryFn: () => getPieGraph(meterId),
    select: (data) => (data ? [data] : []),
  });

  if (isLoading || isFetching) {
    return (
      <Center>
        <Loader size="xs" />
      </Center>
    );
  }

  if (!data) {
    return (
      <Center>
        <Text>Информация не найдена</Text>
      </Center>
    );
  }

  return (
    <Grid>
      <Grid.Col span="content">
        <VectorChart meterId={meterId} />
      </Grid.Col>
      <Grid.Col span="content">
        <StyledDataTable
          highlightOnHover
          minHeight={150}
          striped
          withBorder
          withColumnBorders
          fetching={isLoading || isFetching}
          records={data}
          groups={powerGroupColumns}
        />
      </Grid.Col>
    </Grid>
  );
};
