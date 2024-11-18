import { Anchor, Box, Group, Text } from "@mantine/core";
import { DataTableColumn } from "mantine-datatable";
import { useMemo } from "react";

export const useDefaultColumns = () => {
  const columns: DataTableColumn[] = [
    {
      accessor: "deviceType",
      title: "Тип устройства",
      draggable: true,
      toggleable: true,
      sortable: true,
      render: ({ deviceType }) => <Text>{String(deviceType)}</Text>,
    },
    {
      accessor: "date",
      title: "Дата",
      draggable: true,
      toggleable: true,
      sortable: true,
      render: ({ date }) => <Text>{String(date)}</Text>,
    },
    {
      accessor: "user",
      title: "Пользователь",
      draggable: true,
      toggleable: true,
      sortable: true,
      render: ({ user }) => <Text>{String(user)}</Text>,
    },
    {
      accessor: "total",
      title: "Всего",
      draggable: true,
      toggleable: true,
      sortable: true,
      render: ({ total }) => <Text>{String(total)}</Text>,
    },
    {
      accessor: "success",
      title: "Успешно",
      draggable: true,
      toggleable: true,
      sortable: true,
      render: ({ success }) => <Text>{String(success)}</Text>,
    },
    {
      accessor: "error",
      title: "Ошибка",
      draggable: true,
      toggleable: true,
      sortable: true,
      render: ({ error }) => <Text>{String(error)}</Text>,
    },
    {
      accessor: "action",
      title: "Действие",
      draggable: true,
      toggleable: true,
      render: ({ action }) => <Text>{String(action)}</Text>,
    },
    {
      accessor: "status",
      title: "Статус",
      draggable: true,
      toggleable: true,
      render: ({ status }) => <Text>{String(status)}</Text>, // Исправлено
    },
  ];

  return columns;
};
