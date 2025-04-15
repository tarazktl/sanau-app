"use client";

import {
  TReactFC,
} from "@/shared";
import {
  Button,
  Center,
  Grid,
  Space,
  Text
} from "@mantine/core";
import { DynamicReportSelect } from "./ui/report-select";

import {
  getDynamicReportColumns
} from "@/entities/report/api/report-api";
import { MODAL_ID_EXPORT_REPORT } from "@/shared/global-id/modal-id.constants";
import { IconFileExport, IconFilterOff, IconHelp } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { parseAsInteger, parseAsString, useQueryStates } from "nuqs";
import { openAppModal } from "../modal/open-app-modal";
import { DynamicReportTable } from "./ui/report-table";
import { HelpDrawer } from "./ui/help-drawer";
import { useHelpDrawerStore } from "./lib/drawer-store";
export const DynamicReportTableContainer: TReactFC = () => {
  const { meterType } = useParams();
  const { open } = useHelpDrawerStore();

  const [queryParams, setQueryParams] = useQueryStates({
    reportId: parseAsString.withDefault(""),
    page: parseAsInteger.withDefault(1),
    filter: parseAsString.withDefault(""),
    sort: parseAsString.withDefault(""),
  });

  const { data: columns, isLoading: isColumnsLoading } = useQuery({
    queryKey: ["report-columns", queryParams.reportId],
    queryFn: () => getDynamicReportColumns(queryParams.reportId),
    enabled: !!queryParams.reportId,
  });

  const onSelectReport = (reportId: string) => {
    setQueryParams({ reportId });
  };

  const onPageChange = (page: number) => {
    setQueryParams({ page });
  };

  const onFilterChange = (filter: string) => {
    setQueryParams({ filter });
  };

  const onSortChange = (direction: string, columnAccessor: string) => {
    setQueryParams({ sort: `${columnAccessor}:${direction}` });
  };

  const onOpenExportModal = () => {
    openAppModal(MODAL_ID_EXPORT_REPORT, {
      title: "Экспорт отчета",
    });
  };

  const onClearFilters = () => {
    setQueryParams({ filter: null });
    setQueryParams({ sort: null });
  };

  const onClearFilter = (key: string) => {
    const filter = queryParams.filter.split(",").filter((f) => !f.includes(key));
    setQueryParams({ filter: filter.join(",") });
  };

  return (
    <>
      <Grid>
        <Grid.Col span="auto">
          <DynamicReportSelect
            reportId={queryParams.reportId}
            onSelectReport={onSelectReport}
          />
        </Grid.Col>
        <Grid.Col span="content">
          <Button
            leftSection={<IconFileExport size={16} />}
            disabled={!queryParams.reportId}
            onClick={onOpenExportModal}
          >
            Экспорт
          </Button>
        </Grid.Col>
        <Grid.Col span="content">
          <Button
            
            color="blue"
            leftSection={<IconHelp size={16} />}
            disabled={!queryParams.reportId}
            onClick={open}
            >
              Как это работает?
            </Button>
         
        </Grid.Col>
    
        <Grid.Col span="content">
          {(queryParams.filter || queryParams.sort) && (
            <Button
              leftSection={<IconFilterOff size={16} />}
              disabled={!queryParams.reportId}
              onClick={onClearFilters}
            >
              Очистить фильтры
            </Button>
          )}
        </Grid.Col>
      </Grid>

      <HelpDrawer />
      <Space h="xs" />
      {queryParams.reportId ? (
        <>
          <DynamicReportTable
            onClearFilter={onClearFilter}
            isColumnsLoading={isColumnsLoading}
            columns={columns ?? []}
            queryParams={queryParams}
            onPageChange={onPageChange}
            onFilterChange={onFilterChange}
            onSortChange={onSortChange}
          />
        </>
      ) : (
        <Center>
          <Text>Выберите отчет</Text>
        </Center>
      )}
    </>
  );
};
