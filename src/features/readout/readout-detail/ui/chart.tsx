import {
  IElectricReadout,
  IWarmReadout,
  IWaterReadout,
  IGasReadout,
} from "@/entities/readout/types";
import { TReactFC } from "@/shared";
import { Paper, Group, Center, Loader } from "@mantine/core";
import { ChartChangeSegment } from "./chart-change-segment";
import { ChartFilterButtons } from "./chart-filter-buttons";
import { SanauLineChart } from "./line-chart";
import { parseAsBoolean, useQueryState } from "nuqs";
import { BarChart } from "./bar-chart";
import { match } from "ts-pattern";
import { VectorChart } from "./vector-chart";
import { VectorChartDetail } from "./vector-chart-detail";

interface IChartProps {
  readoutData:
    | IElectricReadout[]
    | IWarmReadout[]
    | IWaterReadout[]
    | IGasReadout[];
  isLoading: boolean;
}

export const Chart: TReactFC<IChartProps> = ({ readoutData, isLoading }) => {
  const [chartSegmentValue] = useQueryState("chartSegmentValue", {
    defaultValue: "barChart",
  });

  const [activeSelectedMeterId] = useQueryState("activeSelectedMeterId", {
    defaultValue: "",
  });

  const [isSelectAll] = useQueryState(
    "isSelectAll",
    parseAsBoolean.withDefault(true)
  );

  return (
    <Paper p="md" mb="md">
      {match(isLoading)
        .with(true, () => (
          <Center
            h={300}
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Loader />
          </Center>
        ))
        .otherwise(() => (
          <>
            <Group justify="space-between" mb="md">
              <ChartChangeSegment />
              <ChartFilterButtons />
            </Group>

            {chartSegmentValue === "barChart" && (
              <BarChart readoutData={readoutData} />
            )}
            {chartSegmentValue === "lineChart" && (
              <SanauLineChart readoutData={readoutData} />
            )}
            {chartSegmentValue === "vectorChart" && isSelectAll === false && (
              <VectorChartDetail meterId={activeSelectedMeterId} />
            )}
          </>
        ))}
    </Paper>
  );
};
