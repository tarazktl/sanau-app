import { EmptyPage, ICON_SIZE_LG, TReactFC } from "@/shared";
import { LineChart, BarChart as MantineBarChart } from "@mantine/charts";
import { useChartData } from "../lib/use-chart-data";
import {
  IElectricReadout,
  IWarmReadout,
  IWaterReadout,
  IGasReadout,
} from "@/entities/readout/types";
import { IconChartDots } from "@tabler/icons-react";

interface ISanauLineChartProps {
  readoutData:
    | IElectricReadout[]
    | IWarmReadout[]
    | IWaterReadout[]
    | IGasReadout[];
}

export const SanauLineChart: TReactFC<ISanauLineChartProps> = ({
  readoutData,
}) => {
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
    <LineChart
      h={300}
      data={data}
      dataKey="date"
      series={series}
      curveType="linear"
    />
  );
};
