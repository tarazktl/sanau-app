"use client";

import {
  getReports,
  getReportTypesByMeterType,
} from "@/entities/report/api/report-api";
import { TReactFC } from "@/shared";
import { REPORT_TYPE } from "@/shared/constants/url-query/report-query";
import { Loader, Select } from "@mantine/core";
import { IconFileDescription } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useQueryState } from "nuqs";

type DynamicReportSelectProps = {
  onSelectReport: (reportId: string) => void;
  reportId: string;
};

export const DynamicReportSelect: TReactFC<DynamicReportSelectProps> = ({
  onSelectReport,
  reportId,
}) => {
  const { meterType } = useParams();

  const { data, isLoading } = useQuery({
    queryKey: ["dynamic-report-types", meterType],
    queryFn: () => getReportTypesByMeterType(meterType as string),
    enabled: !!meterType,
  });

  const handleChange = (value: string | null) => {
    if (value === null) {
      return;
    }

    onSelectReport(value);
  };

  if (isLoading) {
    return <Loader size="xs" />;
  }

  if (!data) {
    return null;
  }

  return (
    <Select
      //variant="filled"
      data={data ? data?.map((report) => ({
        value: report.recordId,
        label: report.description,
      })) : []}
      placeholder="Выберите тип отчета"
      nothingFoundMessage="Нет доступных отчетов"
      leftSection={
        isLoading ? <Loader size="xs" /> : <IconFileDescription size={20} />
      }
      searchable
      value={reportId}
      onChange={handleChange}
    />
  );
};
