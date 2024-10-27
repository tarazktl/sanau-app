import { useMemo } from "react";
import { Box, Group, Text } from "@mantine/core";
import { CustomBadge, ImagePreview } from "@/shared";
import {
  DataTableColumn,
  DataTableColumnToggle,
  useDataTableColumns,
} from "mantine-datatable";
import { IReadoutMeter } from "@/entities/readout/types/readout-meter-type";
import { useBaseColumns } from "./use-base-columns";

export const useDefaultColumns = () => {
  const baseColumns = useBaseColumns();

  const columns = useMemo(() => {
    return [
      {
        accessor: "serialNumber",
        title: "Серийный номер",
        draggable: true,
        toggleable: true,
        render: ({ serialNumber, title }) => {
          return <Text fz={13}>{serialNumber ?? title}</Text>;
        },
      },
      {
        accessor: "ip",
        title: "IP адрес",
        draggable: true,
        toggleable: true,
      },
      ...baseColumns,
    ] as DataTableColumn<IReadoutMeter>[];
  }, []);

  return columns;
};
