import { IOperator } from "@/entities/operator";
import { CustomBadge, formatDateWithTime } from "@/shared";
import { DataTableColumn } from "mantine-datatable";
import { Text } from "@mantine/core";

export const useGetOperatorColumns = (): DataTableColumn<IOperator>[] => {
  const columns = [
    {
      accessor: "fullName",
      title: "ФИО",
    },

    {
      accessor: "login",
      title: "Логин",
    },

    {
      accessor: "status",
      title: "Статус",
      width: 150,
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
        return (
          <Text size="xs" truncate>
            {" "}
            {record.email}
          </Text>
        );
      },
      width: 150,
    },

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
  ] as DataTableColumn<IOperator>[];

  return columns;
};
