"use client";

import {
  TMeterType,
  SELECTED_METERS,
  TReactFC,
  StyledDataTable,
} from "@/shared";
import { useGetMonitoringColumns } from "../lib/use-get-monitoring-table";
import { useQuery } from "@tanstack/react-query";
import { getMonitoringList } from "@/entities/monitoring/api/monitoring-api";
import { useQueryState } from "nuqs";
import { paramSelectData } from "@/entities/readout/lib/param-select-options";
import { periodSelectData } from "@/entities/readout/lib/period-select-options";
import { useParams } from "next/navigation";

export const MonitoringTable: TReactFC = () => {
  const { token } = useParams();

  const { data, isLoading } = useQuery({
    queryKey: ["monitoring"],
    staleTime: 8 * 60 * 60 * 1000,
    queryFn: () => getMonitoringList(token as string),
    select(data) {
      return data?.map((item) => ({
        key: item.meterId,
        id: item.meterId,
        ...item,
      }));
    },
  });

  const columns = useGetMonitoringColumns(data && data[0]);

  return (
    <StyledDataTable
      records={data || []}
      fetching={isLoading}
      columns={columns}
      pinFirstColumn
      withBorder
      withColumnBorders
      highlightOnHover
    />
  );
};
