import { IOperator } from "@/entities/operator";
import {
  CustomBadge,
  formatDateWithTime,
  OptionsMenuButton,
  showErrorNotification,
  showLoadingNotification,
} from "@/shared";
import { DataTableColumn } from "mantine-datatable";
import { Button, Menu, Text, Tooltip } from "@mantine/core";
import { convertToMyPhoneNumberType } from "@/shared/utils/convertPhoneNumber";
import { IconEdit, IconLock, IconTrash } from "@tabler/icons-react";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";
import { deleteOperator } from "@/entities/operator/api/operator-api";
import { openConfirmModal } from "@mantine/modals";
import { useQueryState } from "nuqs";

export const useGetOperatorColumns = (): DataTableColumn<IOperator>[] => {
  const { mutate: deleteOperatorMutation } = useMutation({
    mutationFn: (id: string) => deleteOperator(id),

    onSuccess: () => {
      showLoadingNotification({
        updateId: "delete-operator",
        notificationProps: {
          title: "Удаление оператора",
          message: "Оператор успешно удален",
        },
      });
    },
    onError: (error) => {
      showErrorNotification({
        updateId: "delete-operator",
        notificationProps: {
          title: "Удаление оператора",
          message: error.message ?? "Ошибка при удалении оператора",
        },
      });
    },
  });
  const handleDeleteOperator = (id: string) => {
    showLoadingNotification({
      notificationProps: {
        id: "delete-operator",
        title: "Удаление оператора",
        message: "Удаление оператора...",
      },
    });

    deleteOperatorMutation(id);
  };

  const confirmDeleteOperator = (id: string) => {
    openConfirmModal({
      title: "Удаление оператора",
      children: "Вы уверены, что хотите удалить оператора?",
      onConfirm: () => handleDeleteOperator(id),
      labels: {
        confirm: "Удалить",
        cancel: "Отменить",
      },
    });
  };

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
      render: (record: IOperator) => {
        return (
          <Text size="xs" truncate>
            {record.phoneNumber &&
              convertToMyPhoneNumberType(record.phoneNumber)}
          </Text>
        );
      },
    },
    {
      accessor: "email",
      title: "Email",
      render: (record: IOperator) => {
        return (
          <Tooltip label={record.email}>
            <Text size="xs" truncate>
              {record.email}
            </Text>
          </Tooltip>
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
    {
      accessor: "actions",
      title: "Действия",
      width: 100,
      render: (record: IOperator) => {
        return (
          <OptionsMenuButton
            menuItems={
              <>
                <Menu.Item
                  component={Link}
                  href={`/operators/edit/${record.id}`}
                  passHref
                  leftSection={<IconEdit size={14} />}
                >
                  Редактировать
                </Menu.Item>
                <Menu.Item
                  component={Link}
                  href={`/operators/electric/group-permission/${record.id}`}
                  passHref
                  leftSection={<IconLock size={14} />}
                >
                  Доступы к группам
                </Menu.Item>
                <Menu.Item
                  onClick={() => confirmDeleteOperator(record.id)}
                  leftSection={<IconTrash size={14} />}
                >
                  Удалить
                </Menu.Item>
              </>
            }
          />
        );
      },
    },
  ] as DataTableColumn<IOperator>[];

  return columns;
};
