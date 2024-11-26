import { EmptyPage, ICON_SIZE_LG, TReactFC } from "@/shared";
import { BarChart as MantineBarChart } from "@mantine/charts";
import { useChartData } from "../lib/use-chart-data";
import {
  IElectricReadout,
  IWarmReadout,
  IWaterReadout,
  IGasReadout,
} from "@/entities/readout/types";
import { IconChartDonut, IconChartDots } from "@tabler/icons-react";

interface IBarChartProps {
  readoutData:
    | IElectricReadout[]
    | IWarmReadout[]
    | IWaterReadout[]
    | IGasReadout[];
}

export const BarChart: TReactFC<IBarChartProps> = ({ readoutData }) => {
  const { data, series } = useChartData(readoutData);

  if (!data || data.length === 0) {
    return (
      <EmptyPage
        icon={<IconChartDots size={ICON_SIZE_LG} />}
        title="Нет данных"
        description="Данных для отображения графика нет"
        height={300}
      />
    );
  }

  return (
    <MantineBarChart
      h={300}
      maxBarWidth={30}
      data={data}
      dataKey="date"
      series={series}
      tickLine="y"
      withLegend
      minBarSize={3}
      // withBarValueLabel
      xAxisProps={{ padding: { left: 0, right: 10 } }}
    />
  );
};
