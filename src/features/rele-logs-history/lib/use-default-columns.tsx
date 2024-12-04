import { DataTableColumn } from "mantine-datatable";
import { Text } from "@mantine/core";
import { IReleLogsHistory } from "@/entities/rele-logs-history/types/rele-logs-history-types";
import { formatDateWithTime } from "@/shared";

export const useDefaultColumns = () => {
  const columns: DataTableColumn<IReleLogsHistory>[] = [
    {
      accessor: "fixedAt",
      title: "Дата и время",
      render: ({ fixedAt }) => (
        <Text>{formatDateWithTime(fixedAt, { showTime: true }) ?? "-"}</Text>
      ),
    },
    {
      accessor: "login",
      title: "Пользователь",
      render: ({ login }) => <Text>{login ?? "-"}</Text>,
    },
    {
      accessor: "action",
      title: "Действие",
      render: ({ action }) => <Text>{action ?? "-"}</Text>,
    },
    {
      accessor: "deviceName",
      title: "Устройства",
      render: ({ deviceName }) => <Text>{deviceName ?? "-"}</Text>,
    },
    {
      accessor: "status",
      title: "Статус",
      render: ({ status }) => <Text>{status ?? "-"}</Text>,
    },
  ];

  return columns;
};
