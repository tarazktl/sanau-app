import {
  electricParamOptions,
  paramSelectData,
  warmParamOptions,
  waterParamOptions,
} from "@/entities/readout/lib";
import {
  monitoringOptions,
  periodSelectData,
} from "@/entities/readout/lib/period-select-options";
import {
  OptionParamType,
  WarmParamType,
  ElectricParamType,
  WaterParamType,
  DatePeriodType,
  SelectOption,
} from "@/entities/readout/types";
import { DateFilter, SelectFilter } from "@/entities/readout/ui";
import { TMeterType, TReactFC, useQueryParam } from "@/shared";
import { Grid } from "@mantine/core";
import { useParams, usePathname, useSearchParams } from "next/navigation";

export const ReadoutFilterList: TReactFC = () => {
  const { meterType } = useParams();
  const currentDate = new Date();
  const previousMonthDate = new Date(
    currentDate.setMonth(currentDate.getMonth() - 1)
  );

  const pathName = usePathname();

  const dateFrom = useQueryParam("dateFrom");

  const disabledDates = {
    to: new Date(),
    from: new Date(new Date().setMonth(new Date().getMonth() - 1)),
  };

  const isMonitoring = pathName.includes("monitoring");

  return (
    <Grid>
      <Grid.Col span={3}>
        <SelectFilter
          label="Группировать"
          queryKey="period"
          selectData={
            isMonitoring
              ? (monitoringOptions as any)
              : periodSelectData[meterType as TMeterType]
          }
          defaultValue={periodSelectData[meterType as TMeterType][0].value}
        />
      </Grid.Col>
      {!isMonitoring && (
        <Grid.Col span={3}>
          <SelectFilter
            label="Параметры"
            queryKey="param"
            selectData={paramSelectData[meterType as TMeterType]}
            defaultValue={paramSelectData[meterType as TMeterType][0].value}
          />
        </Grid.Col>
      )}

      <Grid.Col span={3}>
        <DateFilter
          defaultValue={previousMonthDate.toISOString()}
          queryKey="dateFrom"
          label="Дата от"
          minDate={disabledDates.from}
          maxDate={disabledDates.to}
        />
      </Grid.Col>
      <Grid.Col span={3}>
        <DateFilter
          defaultValue={new Date().toISOString()}
          queryKey="dateTo"
          label="Дата до"
          maxDate={disabledDates.to}
          minDate={dateFrom ? new Date(dateFrom) : disabledDates.from}
        />
      </Grid.Col>
    </Grid>
  );
};
