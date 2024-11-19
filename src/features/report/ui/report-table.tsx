import { Box, Table } from "@mantine/core";
import { StyledDataTable, TReactFC } from "@/shared";
import { useQuery } from "@tanstack/react-query";
import { getConcentrators } from "@/entities/report/api/report-api";
import { IConcentrator } from "@/entities/report/types/report-type";
import { useState } from "react";
import { useTreeStore } from "@/entities/meter-structure/lib/use-tree-store";

export const ReportTable: TReactFC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ["report-concentrator"],
    queryFn: () => getConcentrators(),
  });

  const { checkedNodeIds, setCheckedNodeIds } = useTreeStore();

  return (
    <StyledDataTable
      records={data ?? []}
      fetching={isLoading}
      style={{
        height: "calc(100vh - 240px)",
      }}
      columns={[
        {
          title: "Ip",
          accessor: "ip",
        },
        {
          title: "Кол-во счетчиков",
          accessor: "totalMeters",
        },
      ]}
      selectedRecords={data?.filter((item) => checkedNodeIds.includes(item.id))}
      onSelectedRecordsChange={(records) => {
        setCheckedNodeIds(records.map((record) => record.id));
      }}
      withBorder
    />
  );
};
