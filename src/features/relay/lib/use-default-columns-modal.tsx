import { DataTableColumn } from "mantine-datatable";
import { Text } from "@mantine/core";
import { IRelayHistoryById } from "@/entities/relay-history/types/relay-history-types";
export const useDefaultColumnsRelayModal = () => {
  const columns: DataTableColumn<IRelayHistoryById>[] = [
    {
      accessor: "serial",
      title: "Серийный номер",
      render: ({ serial }) => <Text>{serial ?? "Не указано"}</Text>,
    },
    {
      accessor: "ip",
      title: "IP адрес",
      render: ({ ip }) => <Text>{ip ?? "Не указано"}</Text>,
    },
    {
      accessor: "message",
      title: "Сообщение",
      render: ({ message }) => <Text>{message ?? "Не указано"}</Text>,
    },
    {
      accessor: "status",
      title: "Статус",
      render: ({ status }) => <Text>{status?.text ?? "Не указано"}</Text>,
    },
  ];

  return columns;
};
