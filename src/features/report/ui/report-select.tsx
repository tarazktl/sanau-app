"use client";

import { getReports } from "@/entities/report/api/report-api";
import { TReactFC } from "@/shared";
import { REPORT_TYPE } from "@/shared/constants/url-query/report-query";
import { Loader, Select } from "@mantine/core";
import { IconFileDescription } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useQueryState } from "nuqs";

export const ReportSelect: TReactFC = () => {
  const { meterType } = useParams();

  const [reportType, setReportType] = useQueryState(REPORT_TYPE);

  const { data, isLoading } = useQuery({
    queryKey: ["reports"],
    queryFn: () => getReports(meterType as string),
    enabled: !!meterType,
  });

  const handleChange = (value: string | null) => {
    if (value === null) {
      return;
    }

    setReportType(value);
  };

  if (isLoading) {
    return <Loader size="xs" />;
  }
  

  return (
    <Select
      variant="filled"
      data={data?.map((report) => ({
        value: report.value,
        label: report.description,
      }))}
      placeholder="Выберите отчет"
      nothingFoundMessage="Нет доступных отчетов"
      leftSection={
        isLoading ? <Loader size="xs" /> : <IconFileDescription size={20} />
      }
      searchable
      value={reportType}
      onChange={handleChange}
    />
  );
};
