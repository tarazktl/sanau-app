"use client";

import { useTreeStore } from "@/entities/meter-structure/lib/use-tree-rc-store";
import { RCStructureTree } from "@/entities/meter-structure/structure-tree";
import { DateFilter } from "@/entities/readout/ui";
import { downloadReport, getConcentrators, getReports } from "@/entities/report/api/report-api";
import {
  IReportType
} from "@/entities/report/types/report-type";
import {
  showErrorNotification,
  showLoadingNotification,
  showSuccessNotification,
  TMeterType,
  TReactFC
} from "@/shared";
import {
  REPORT_DATE_FROM,
  REPORT_DATE_TO,
  REPORT_TYPE
} from "@/shared/constants/url-query/report-query";
import { Button, Grid, Paper, ScrollAreaAutosize } from "@mantine/core";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useQueryState } from "nuqs";
import { useMemo } from "react";
import { match } from "ts-pattern";
import { ReportSelect } from "./ui/report-select";
import { ReportTable } from "./ui/report-table";
import { StructureTreeSearchBar } from "@/entities/meter-structure/ui/structure-tree-search-bar.ui";
import { useViewportSize } from "@mantine/hooks";
import { useRootStructureMeters } from "@/entities/meter-structure/lib/use-structure-api";

export const Report: TReactFC = () => {
  const { meterType } = useParams();

  const { height, width } = useViewportSize();


  const { data: reports, isLoading } = useQuery({
    queryKey: ["reports"],
    queryFn: () => getReports(meterType as string),
    enabled: !!meterType,
  });

  const currentDate = new Date();
  const dateToDefault = new Date(currentDate); // сегодня
  const dateFromDefault = new Date(currentDate);
  dateFromDefault.setMonth(dateFromDefault.getMonth() - 1); // месяц назад
  
  // Обработка случаев, когда например 31 июня → 31 мая не существует
  if (dateFromDefault.getDate() !== dateToDefault.getDate()) {
    dateFromDefault.setDate(1); // чтобы не было переполнения месяца
  }

  const [reportType] = useQueryState(REPORT_TYPE);
  console.log("report type", reportType);

  // const disabledDates = {
  //   to: new Date(),
  //   from: new Date(new Date().setMonth(new Date().getMonth() - 1)),
  // };

  const [dateFrom] = useQueryState(REPORT_DATE_FROM, {
    defaultValue: dateFromDefault.toISOString(),
  });
  const [dateTo] = useQueryState(REPORT_DATE_TO, {
    defaultValue: dateToDefault.toISOString(),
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

  const { data: concentrators, isLoading: isLoadingConcentrators } = useQuery({
    queryKey: ["report-concentrator"],
    queryFn: () => getConcentrators(),
  });

  const { data: rootData, isLoading: rootLoading } = useRootStructureMeters(
    meterType as TMeterType,
    "ALL",
    "",
    true
  );

  const handleDownloadReportForAll = async () => {

    let concentratorsIds: string[] = [];

    if(report?.meterType === "GPRS"){
      concentratorsIds = concentrators?.map((item) => item.id) ?? [];
    } else {
      concentratorsIds = rootData?.map((item) => item.key) ?? [];
    }

    showLoadingNotification({
      notificationProps: {
        id: "download-report-for-all",
        title: "Сформирование отчета",
      },
    });

    await mutate({
      from: dateFrom ?? "",
      to: dateTo ?? "",
      meters: concentratorsIds,
      type: report.type,
      meterType: report.meterType,
      timeType: report.timeType,
      parameter: report.parameter,
      recordId: report.value,
    });

  };

  const parsedDateFrom = dateFrom ? new Date(dateFrom) : undefined;
const parsedDateTo = dateTo ? new Date(dateTo) : undefined;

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
            defaultValue={dateFrom ?? dateFromDefault.toISOString()}
            queryKey={REPORT_DATE_FROM}
            label="Дата от"
            //minDate={parsedDateTo ? new Date(new Date(parsedDateTo).setMonth(parsedDateTo.getMonth() - 1)) : undefined}
            //maxDate={parsedDateTo}
          />
        </Grid.Col>
        <Grid.Col span="content">
        <DateFilter
            defaultValue={dateTo ?? dateToDefault.toISOString()}
            queryKey={REPORT_DATE_TO}
            label="Дата до"
            //minDate={parsedDateFrom}
            //maxDate={parsedDateFrom ? new Date(new Date(parsedDateFrom).setMonth(parsedDateFrom.getMonth() + 1)) : undefined}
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
        <Grid.Col span="content">
          <Button
            disabled={reportType === null}
            onClick={handleDownloadReportForAll}
          >
            Сформировать для всех
          </Button>
        </Grid.Col>
      </Grid>
      <StructureTreeSearchBar />
      {match(report?.meterType)
        .with("GPRS", () => <ReportTable />)
        .otherwise(() => (
          // <ScrollAreaAutosize offsetScrollbars h={"calc(100% - 100px)"}>
            <RCStructureTree
              withMeters={true}
              isEditable={false}
              checkable={reportType !== null}
              height={height - 300}
            />
         // </ScrollAreaAutosize>
        ))}
    </Paper>
  );
};
