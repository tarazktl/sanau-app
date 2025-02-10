import { DataTableColumn } from "mantine-datatable";
import { ColorSwatch, Group, Text } from "@mantine/core";
import { RelayHistoryRecord } from "@/entities/relay-history/types/relay-history-types";
import { CustomBadge } from "@/shared";

const statusOptions: {
  [key: string]: {
    label: string;
    color: string;
    boxColor: string;
  };
} = {
  completed: {
    label: "Выполнено",
    boxColor: "#58A337",
    color: "#CCF4B8",
  },
  error: {
    label: "Ошибка",
    boxColor: "#FF4243",
    color: "#FFE8E4",
  },
  "partially-completed": {
    label: "Частично выполнено",
    boxColor: "#FF9F1C",
    color: "#f9ddb0",
  },
};

export const useDefaultColumns = () => {
  const renderStatusBadge = (status: {
    name: "completed" | "error" | "partially-completed";
    text: string | null;
  }) => {
    const statusOption = statusOptions[status.name];
    if (statusOption) {
      return (
        <CustomBadge
          label={status.text ?? statusOption.label}
          color={statusOption.color}
          boxColor={statusOption.boxColor}
        />
      );
    }

    return <CustomBadge label="Не указано" color="gray" boxColor="gray" />;
  };

  const columns: DataTableColumn<RelayHistoryRecord>[] = [
    {
      accessor: "deviceType",
      title: "Тип устройства",
      render: ({ deviceType }) => (
        <Text size="xs">{deviceType?.text ?? "Не указано"}</Text>
      ),
    },
    {
      accessor: "createdAt",
      title: "Дата создания",
      render: ({ createdAt }) => (
        <Text size="xs">
          {createdAt ? new Date(createdAt).toLocaleString() : "Не указано"}
        </Text>
      ),
    },
    {
      accessor: "createdBy",
      title: "Пользователь",
      render: ({ createdBy }) => (
        <Text size="xs">{createdBy ?? "Не указано"}</Text>
      ),
    },
    {
      accessor: "totalCount",
      title: "Всего",
      render: ({ totalCount }) => <Text size="xs">{totalCount ?? "-"}</Text>,
    },
    {
      accessor: "successCount",
      title: "Успешно",
      render: ({ successCount }) => (
        <Text size="xs">{successCount ?? "-"}</Text>
      ),
    },
    {
      accessor: "failureCount",
      title: "Ошибка",
      render: ({ failureCount }) => (
        <Text size="xs">{failureCount ?? "-"}</Text>
      ),
    },
    {
      accessor: "relayAction",
      title: "Действие",
      render: ({ relayAction }) => (
        <Group gap="xs">
          <ColorSwatch
            color={relayAction?.action === "relayOn" ? "#58A337" : "#FF4243"}
            size={8}
          />
          <Text size="xs">{relayAction?.text ?? "Не указано"}</Text>
        </Group>
      ),
    },
    {
      accessor: "status",
      title: "Статус",
      render: ({ status }) => status && renderStatusBadge(status),
    },
  ];

  return columns;
};
