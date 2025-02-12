"use client";

import { MeterStructureTree } from "@/entities/meter-structure/ui/structure-tree.ui";
import {
  showErrorNotification,
  showLoadingNotification,
  showSuccessNotification,
  TReactFC,
  useQueryParam,
} from "@/shared";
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
import { match } from "ts-pattern";
import { useMemo } from "react";
import { downloadReport, getReports } from "@/entities/report/api/report-api";
import { useParams } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  DownloadReportParam,
  IReportType,
} from "@/entities/report/types/report-type";
import { ReportTable } from "./ui/report-table";
import { RCStructureTree } from "@/entities/meter-structure/ui/rc-tree";
import { useTreeStore } from "@/entities/meter-structure/lib/use-tree-rc-store";

export const Report: TReactFC = () => {
  const { meterType } = useParams();

  const { data: reports, isLoading } = useQuery({
    queryKey: ["reports"],
    queryFn: () => getReports(meterType as string),
    enabled: !!meterType,
  });

  const currentDate = new Date();
  const previousMonthDate = new Date(
    currentDate.setMonth(currentDate.getMonth() - 1)
  );

  const [reportType] = useQueryState(REPORT_TYPE);
  console.log("report type", reportType);

  const disabledDates = {
    to: new Date(),
    from: new Date(new Date().setMonth(new Date().getMonth() - 1)),
  };

  const [dateFrom] = useQueryState(REPORT_DATE_FROM, {
    defaultValue: previousMonthDate.toISOString(),
  });
  const [dateTo] = useQueryState(REPORT_DATE_TO, {
    defaultValue: currentDate.toISOString(),
  });



  const { checkedKeys, setCheckedKeys } = useTreeStore();

  const report = useMemo(() => {
    if (!reportType) {
      return null;
    }

    return reports?.find((item) => item.value === reportType);
  }, [reportType, reports]) as IReportType;

  console.log("report = ", reports);

  const { mutate } = useMutation({
    mutationKey: ["downloadReport"],
    mutationFn: downloadReport,
    onSuccess: (data) => {
      const blob = new Blob([data]);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${report.description}.xlsx`;
      a.click();
      showSuccessNotification({
        updateId: "download-report",
        notificationProps: {
          title: "Отчет сформирован",
        },
      });
    },
    onError: (error) => {
      showErrorNotification({
        updateId: "download-report",
        notificationProps: {
          title: "Ошибка при формировании отчета",
          message: error.message ?? "Не удалось сформировать отчет",
        },
      });
    },
  });

  const handleDownloadReport = async () => {
    showLoadingNotification({
      notificationProps: {
        id: "download-report",
        title: "Сформирование отчета",
      },
    });

    await mutate({
      from: dateFrom ?? "",
      to: dateTo ?? "",
      meters: checkedKeys.map((key) => key.toString()),
      type: report.type,
      meterType: report.meterType,
      timeType: report.timeType,
      parameter: report.parameter,
      recordId: report.value,
    });
  };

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
          <Button
            disabled={checkedKeys.length === 0 || reportType === null}
            onClick={handleDownloadReport}
          >
            Сформировать
          </Button>
        </Grid.Col>
      </Grid>
      {match(report?.meterType)
        .with("GPRS", () => <ReportTable />)
        .otherwise(() => (
          <ScrollAreaAutosize offsetScrollbars h={"calc(100% - 50px)"}>
            <RCStructureTree
              isEditable={false}
              checkable={reportType !== null}
            />
          </ScrollAreaAutosize>
        ))}
    </Paper>
  );
};
