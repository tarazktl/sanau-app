import { DataTableColumn } from "mantine-datatable";
import { Text } from "@mantine/core";
import { IClient } from "@/entities/client/types/client-types";
import { formatDateWithTime } from "@/shared";
export const useDefaultColumns = () => {
  const columns: DataTableColumn<IClient>[] = [
    {
      accessor: "createdAt",
      title: "Дата рег-ции",
      render: ({ createdAt }) => (
        <Text>{formatDateWithTime(createdAt, { showTime: true }) ?? "-"}</Text>
      ),
    },
    {
      accessor: "roleName",
      title: "Тип",
      render: ({ roleName }) => <Text>{roleName ?? "-"}</Text>,
    },
    {
      accessor: "fullName",
      title: "ФИО",
      render: ({ fullName }) => <Text>{fullName ?? "-"}</Text>,
    },
    {
      accessor: "personalAccountNumber",
      title: "Номер лиц.счета",
      render: ({ personalAccountNumber }) => (
        <Text>{personalAccountNumber ?? "-"}</Text>
      ),
    },
    {
      accessor: "phoneNumber",
      title: "Телефон",
      render: ({ phoneNumber }) => <Text>{phoneNumber ?? "-"}</Text>,
    },
    {
      accessor: "email",
      title: "Email",
      render: ({ email }) => <Text>{email ?? "-"}</Text>,
    },
    {
      accessor: "status",
      title: "Статус",
      render: ({ status }) => <Text>{status ?? "-"}</Text>,
    },
  ];
  return columns;
};
