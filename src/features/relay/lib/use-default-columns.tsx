import { DataTableColumn } from "mantine-datatable";
import { Text } from "@mantine/core";
import { RelayHistoryRecord } from "@/entities/relay-history/types/relay-history-types";
export const useDefaultColumns = () => {
  const columns: DataTableColumn<RelayHistoryRecord>[] = [
    {
      accessor: "deviceType",
      title: "Тип устройства",
      render: ({ deviceType }) => (
        <Text>{deviceType?.text || "Не указано"}</Text>
      ),
    },
    {
      accessor: "createdAt",
      title: "Дата создания",
      render: ({ createdAt }) => (
        <Text>
          {createdAt ? new Date(createdAt).toLocaleString() : "Не указано"}
        </Text>
      ),
    },
    {
      accessor: "createdBy",
      title: "Пользователь",
      render: ({ createdBy }) => <Text>{createdBy || "Не указано"}</Text>,
    },
    {
      accessor: "totalCount",
      title: "Всего",
      render: ({ totalCount }) => (
        <Text>{totalCount !== null ? totalCount : "-"}</Text>
      ),
    },
    {
      accessor: "successCount",
      title: "Успешно",
      render: ({ successCount }) => (
        <Text>{successCount !== null ? successCount : "-"}</Text>
      ),
    },
    {
      accessor: "failureCount",
      title: "Ошибка",
      render: ({ failureCount }) => (
        <Text>{failureCount !== null ? failureCount : "-"}</Text>
      ),
    },
    {
      accessor: "relayAction",
      title: "Действие",
      render: ({ relayAction }) => (
        <Text>{relayAction?.text || "Не указано"}</Text>
      ),
    },
    {
      accessor: "status",
      title: "Статус",
      render: ({ status }) => <Text>{status?.text || "Не указано"}</Text>,
    },
  ];

  return columns;
};
