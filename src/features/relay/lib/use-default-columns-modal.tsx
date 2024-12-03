import { DataTableColumn } from "mantine-datatable";
import { Text } from "@mantine/core";
import { IRelayHistoryById } from "@/entities/relay-history/types/relay-history-types";
export const useDefaultColumnsRelayModal = () => {
  const columns: DataTableColumn<IRelayHistoryById>[] = [
    {
      accessor: "serial",
      title: "Серийный номер",
      render: ({ serial }) => <Text size="xs">{serial ?? "Не указано"}</Text>,
    },
    {
      accessor: "ip",
      title: "IP адрес",
      render: ({ ip }) => <Text size="xs">{ip ?? "Не указано"}</Text>,
    },
    {
      accessor: "message",
      title: "Сообщение",
      render: ({ message }) => <Text size="xs">{message ?? "Не указано"}</Text>,
    },
    {
      accessor: "status",
      title: "Статус",
      render: ({ status }) => (
        <Text size="xs">{status?.text ?? "Не указано"}</Text>
      ),
    },
  ];

  return columns;
};
