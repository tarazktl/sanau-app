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
        <Text>{formatDateWithTime(createdAt, { showTime: true }) ?? "-"}</Text>
      ),
    },
    {
      accessor: "fullName",
      title: "Пользователь",
      render: ({ fullName }) => <Text>{fullName ?? "-"}</Text>,
    },
    {
      accessor: "userRole",
      title: "Роль",
      render: ({ userRole }) => <Text>{userRole ?? "-"}</Text>,
    },
    {
      accessor: "action",
      title: "Действие",
      render: ({ action }) => <Text>{action ?? "-"}</Text>,
    },
    {
      accessor: "managedUserFullName",
      title: "Подробнее",
      render: ({ managedUserFullName }) => (
        <Text>{managedUserFullName ?? "-"}</Text>
      ),
    },
  ];

  return columns;
};
