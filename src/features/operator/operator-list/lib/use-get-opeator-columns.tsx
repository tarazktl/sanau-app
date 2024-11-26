import { IOperator } from "@/entities/operator";
import { CustomBadge, formatDateWithTime } from "@/shared";
import { DataTableColumn } from "mantine-datatable";
import { Text } from "@mantine/core";

export const useGetOperatorColumns = (): DataTableColumn<IOperator>[] => {
  const columns = [
    {
      accessor: "createdAt",
      title: "Дата рег-ции",
      render: ({ createdAt }) => {
        return (
          <>
            {createdAt &&
              formatDateWithTime(createdAt, {
                useSlashFormat: true,
              })}
          </>
        );
      },
    },
    {
      accessor: "login",
      title: "Логин",
    },
    {
      accessor: "fullName",
      title: "ФИО",
    },
    {
      accessor: "position",
      title: "Должность",
    },
    {
      accessor: "phoneNumber",
      title: "Телефон",
    },
    {
      accessor: "email",
      title: "Email",
      render: (record: IOperator) => {
        return <Text truncate> {record.email}</Text>;
      },
      width: 150,
    },
    {
      accessor: "status",
      title: "Статус",
      render: ({ status }) => {
        const isActive = status === "active";
        return (
          <CustomBadge
            boxColor={isActive ? "#58A337" : "#FF4243"}
            label={isActive ? "Активен" : "Не активен"}
            color={isActive ? "#CCF4B8" : "#FFE8E4"}
          />
        );
      },
    },
  ] as DataTableColumn<IOperator>[];

  return columns;
};
