import { DataTableColumn } from "mantine-datatable";
import { Text } from "@mantine/core";
import { formatDateWithTime } from "@/shared";

import { ISystemLog } from "@/entities/device-logs-history/types/devices-logs-history-types";

export const useDefaultColumns = () => {
  const columns: DataTableColumn<ISystemLog>[] = [
    {
      accessor: "createdAt",
      title: "Дата и время",
      render: ({ createdAt }) => (
        <Text size="xs">
          {formatDateWithTime(createdAt, { showTime: true }) ?? "-"}
        </Text>
      ),
    },
    {
      accessor: "serviceName",
      title: "Сервис",
      render: ({ serviceName }) => <Text size="xs">{serviceName ?? "-"}</Text>,
    },
    {
      accessor: "meterCommonType",
      title: "Тип устройства",
      render: ({ meterCommonType }) => (
        <Text size="xs">{meterCommonType ?? "-"}</Text>
      ),
    },
    {
      accessor: "meterSerialNumber",
      title: "Серийный №",
      render: ({ meterSerialNumber }) => (
        <Text size="xs">{meterSerialNumber ?? "-"}</Text>
      ),
    },
    {
      accessor: "action",
      title: "Действие",
      render: ({ action }) => <Text size="xs">{action ?? "-"}</Text>,
    },
  ];

  return columns;
};
