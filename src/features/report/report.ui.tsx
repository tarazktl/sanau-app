"use client";

import { MeterStructureTree } from "@/entities/meter-structure/ui/structure-tree.ui";
import { TReactFC, useQueryParam } from "@/shared";
import { ReportSelect } from "./ui/report-select";
import { Box, Button, Grid, Paper, ScrollAreaAutosize } from "@mantine/core";
import {
  REPORT_DATE_FROM,
  REPORT_DATE_TO,
  REPORT_TYPE,
  SELECTED_REPORT_METERS,
} from "@/shared/constants/url-query/report-query";
import { DateFilter } from "@/entities/readout/ui";
import { useQueryState } from "nuqs";
import { useTreeStore } from "@/entities/meter-structure/lib/use-tree-store";

export const Report: TReactFC = () => {
  const currentDate = new Date();
  const previousMonthDate = new Date(
    currentDate.setMonth(currentDate.getMonth() - 1)
  );

  const [reportType] = useQueryState(REPORT_TYPE);

  const dateFrom = useQueryParam(REPORT_DATE_FROM);

  const disabledDates = {
    to: new Date(),
    from: new Date(new Date().setMonth(new Date().getMonth() - 1)),
  };

  const { checkedNodeIds } = useTreeStore();

  console.log(checkedNodeIds);

  return (
    <Paper
      p="md"
      h={"calc(100vh - 160px)"}
      style={{
        overflow: "hidden",
      }}
    >
      <Grid mb="md" columns={18}>
        <Grid.Col span="auto">
          <ReportSelect />
        </Grid.Col>
        <Grid.Col span="content">
          <DateFilter
            defaultValue={previousMonthDate.toISOString()}
            queryKey={REPORT_DATE_FROM}
            label="Дата от"
            minDate={disabledDates.from}
            maxDate={disabledDates.to}
          />
        </Grid.Col>
        <Grid.Col span="content">
          <DateFilter
            defaultValue={new Date().toISOString()}
            queryKey={REPORT_DATE_TO}
            label="Дата до"
            maxDate={disabledDates.to}
            minDate={dateFrom ? new Date(dateFrom) : disabledDates.from}
          />
        </Grid.Col>
        <Grid.Col span="content">
          <Button disabled={checkedNodeIds.length === 0 && !!reportType}>
            Сформировать
          </Button>
        </Grid.Col>
      </Grid>
      <ScrollAreaAutosize offsetScrollbars h={"calc(100% - 50px)"}>
        <MeterStructureTree />
      </ScrollAreaAutosize>
    </Paper>
  );
};
