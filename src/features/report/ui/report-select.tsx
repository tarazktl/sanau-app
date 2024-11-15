"use client";

import { getReports } from "@/entities/report/api/report-api";
import { TReactFC } from "@/shared";
import { Loader, Select } from "@mantine/core";
import { IconFileDescription } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";

export const ReportSelect: TReactFC = () => {
  const { meterType } = useParams();

  const { data, isLoading } = useQuery({
    queryKey: ["reports"],
    queryFn: () => getReports(meterType as string),
    enabled: !!meterType,
  });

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
    />
  );
};
