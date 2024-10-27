import {
  electricParamOptions,
  electricPeriodOptions,
  paramSelectData,
  periodSelectData,
  warmParamOptions,
  waterParamOptions,
  waterPeriodOptions,
} from "@/entities/readout/lib";
import {
  OptionParamType,
  WarmParamType,
  ElectricParamType,
  WaterParamType,
  DatePeriodType,
  SelectOption,
} from "@/entities/readout/types";
import { DateFilter, SelectFilter } from "@/entities/readout/ui";
import { TMeterType, TReactFC } from "@/shared";
import { Grid } from "@mantine/core";
import { useParams, useSearchParams } from "next/navigation";

export const ReadoutFilterList: TReactFC = () => {
  const { meterType } = useParams();
  const currentDate = new Date();
  const previousMonthDate = new Date(
    currentDate.setMonth(currentDate.getMonth() - 1)
  );

  return (
    <Grid>
      <Grid.Col span={3}>
        <SelectFilter
          label="Группировать"
          queryKey="period"
          selectData={periodSelectData[meterType as TMeterType]}
          defaultValue={periodSelectData[meterType as TMeterType][0].value}
        />
      </Grid.Col>
      <Grid.Col span={3}>
        <SelectFilter
          label="Параметры"
          queryKey="param"
          selectData={paramSelectData[meterType as TMeterType]}
          defaultValue={paramSelectData[meterType as TMeterType][0].value}
        />
      </Grid.Col>
      <Grid.Col span={3}>
        <DateFilter
          defaultValue={previousMonthDate.toISOString()}
          queryKey="dateFrom"
          label="Дата от"
        />
      </Grid.Col>
      <Grid.Col span={3}>
        <DateFilter
          defaultValue={new Date().toISOString()}
          queryKey="dateTo"
          label="Дата до"
        />
      </Grid.Col>
    </Grid>
  );
};
