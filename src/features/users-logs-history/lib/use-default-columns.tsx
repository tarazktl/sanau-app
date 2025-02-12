import { DataTableColumn } from "mantine-datatable";
import { Text } from "@mantine/core";
import { formatDateWithTime } from "@/shared";
import { IUserLog } from "@/entities/users-logs-history/types/users-logs-history-types";

export const useDefaultColumns = () => {
  const columns: DataTableColumn<IUserLog>[] = [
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
      accessor: "fullName",
      title: "Пользователь",
      render: ({ fullName }) => <Text size="xs">{fullName ?? "-"}</Text>,
    },
    {
      accessor: "userRole",
      title: "Роль",
      render: ({ userRole }) => <Text size="xs">{userRole ?? "-"}</Text>,
    },
    {
      accessor: "action",
      title: "Действие",
      render: ({ action }) => <Text size="xs">{action ?? "-"}</Text>,
    },
    {
      accessor: "managedUserFullName",
      title: "Подробнее",
      render: ({ managedUserFullName }) => (
        <Text size="xs">{managedUserFullName ?? "-"}</Text>
      ),
    },
  ];

  return columns;
};
