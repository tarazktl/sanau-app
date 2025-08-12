"use client";

import { useMemo } from "react";
import { Grid } from "@mantine/core";
import { useParams, usePathname } from "next/navigation";
import { DateFilter } from "@/entities/readout/ui/date-filter.ui";
import { SelectFilter } from "@/entities/readout/ui/select-filter.ui";
import { paramSelectData } from "@/entities/readout/lib";
import { monitoringOptions, periodSelectData } from "@/entities/readout/lib/period-select-options";
import { TMeterType, TReactFC } from "@/shared";

const now = () => new Date();
const monthAgo = (base = new Date()) => {
  const d = new Date(base);
  d.setMonth(d.getMonth() - 1);
  return d;
};

export const ReadoutFilterList: TReactFC = () => {
  const { meterType } = useParams();
  const isMonitoring = usePathname().includes("monitoring");

  const defaultFromISO = useMemo(() => monthAgo().toISOString(), []);
  const defaultToISO = useMemo(() => now().toISOString(), []);

  const periodOptions = useMemo(
    () => (isMonitoring ? monitoringOptions : periodSelectData[meterType as TMeterType]),
    [isMonitoring, meterType]
  );
  const paramOptions = useMemo(
    () => paramSelectData[meterType as TMeterType],
    [meterType]
  );

  return (
    <Grid>
      <Grid.Col span={3}>
        <SelectFilter
          label="Группировать"
          queryKey="period"
          selectData={periodOptions as any}
          defaultValue={periodOptions[0].value}
        />
      </Grid.Col>

      {!isMonitoring && (
        <Grid.Col span={3}>
          <SelectFilter
            label="Параметры"
            queryKey="param"
            selectData={paramOptions}
            defaultValue={paramOptions[0].value}
          />
        </Grid.Col>
      )}

      <Grid.Col span={3}>
        <DateFilter
          label="Дата от"
          queryKey="dateFrom"
          defaultValue={defaultFromISO}
          maxDate={now()} // не в будущее
        />
      </Grid.Col>

      <Grid.Col span={3}>
        <DateFilter
          label="Дата до"
          queryKey="dateTo"
          defaultValue={defaultToISO}
          maxDate={now()}
        />
      </Grid.Col>
    </Grid>
  );
};
