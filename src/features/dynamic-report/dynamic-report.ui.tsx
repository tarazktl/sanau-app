"use client";

import { MeterStructureTree } from "@/entities/meter-structure/ui/structure-tree.ui";
import {
  showErrorNotification,
  showLoadingNotification,
  showSuccessNotification,
  TReactFC,
} from "@/shared";
import { DynamicReportSelect } from "./ui/report-select";
import {
  Box,
  Button,
  Center,
  Grid,
  Loader,
  Paper,
  ScrollAreaAutosize,
  Space,
  Text,
} from "@mantine/core";

import { parseAsInteger, parseAsString, useQueryStates } from "nuqs";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  getDynamicReportColumns,
  getDynamicReportData,
} from "@/entities/report/api/report-api";
import { DynamicReportTable } from "./ui/report-table";
import { openAppModal } from "../modal/open-app-modal";
import { MODAL_ID_EXPORT_REPORT } from "@/shared/global-id/modal-id.constants";
import { IconFileExport, IconFilterOff } from "@tabler/icons-react";

export const DynamicReportTableContainer: TReactFC = () => {
  const { meterType } = useParams();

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
    setQueryParams({ filter: `${queryParams.filter},${filter}` });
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

      <Space h="xs" />
      {queryParams.reportId ? (
        <>
          <DynamicReportTable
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
