import { DataTableColumn } from "mantine-datatable";
import { Text } from "@mantine/core";
import { IReleLogsHistory } from "@/entities/rele-logs-history/types/rele-logs-history-types";
import { formatDateWithTime } from "@/shared";

export const useDefaultColumns = () => {
  const columns: DataTableColumn<IReleLogsHistory>[] = [
    {
      accessor: "deviceName",
      title: "Устройства",
      width: 200,
      render: ({ deviceName }) => <Text size="xs">{deviceName ?? "-"}</Text>,
    },
    {
      accessor: "login",
      title: "Пользователь",
      render: ({ login }) => <Text size="xs">{login ?? "-"}</Text>,
    },
    {
      accessor: "fixedAt",
      title: "Дата и время",
      render: ({ fixedAt }) => (
        <Text size="xs">
          {formatDateWithTime(fixedAt, { showTime: true }) ?? "-"}
        </Text>
      ),
    },

    {
      accessor: "action",
      title: "Действие",
      render: ({ action }) => <Text size="xs">{action ?? "-"}</Text>,
    },

    {
      accessor: "status",
      title: "Статус",
      width: "43%",
      render: ({ status }) => (
        <Text size="xs" lineClamp={2}>
          {status ?? "-"}
        </Text>
      ),
    },
  ];

  return columns;
};
