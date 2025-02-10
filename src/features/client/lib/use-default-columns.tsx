import { DataTableColumn } from "mantine-datatable";
import { Menu, Text } from "@mantine/core";
import { IClient } from "@/entities/client/types/client-types";
import {
  convertNumberToCurrency,
  CustomBadge,
  formatDateWithTime,
  OptionsMenuButton,
  showErrorNotification,
  showLoadingNotification,
  showSuccessNotification,
} from "@/shared";
import { IconPencil, IconTrash } from "@tabler/icons-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteСlientById } from "@/entities/client/api/client-api";
import { openConfirmModal } from "@mantine/modals";
import Link from "next/link";
import { convertToMyPhoneNumberType } from "@/shared/utils/convertPhoneNumber";
export const useDefaultColumns = () => {
  const queryClient = useQueryClient();
  const { mutate: deleteСlient } = useMutation({
    mutationKey: ["delete-client"],
    mutationFn: deleteСlientById,
    onSuccess: () => {
      showSuccessNotification({
        updateId: "delete-client",
        notificationProps: {
          title: "Клиент успешно удален",
        },
      });
      queryClient.invalidateQueries({ queryKey: ["clients"] });
    },
    onError: (error) => {
      showErrorNotification({
        updateId: "delete-client",
        notificationProps: {
          title: "Ошибка при удалении клиента",
          message: error.message ?? "Не удалось удалить клиента",
        },
      });
    },
  });

  const handleDeleteClient = async (id: string) => {
    showLoadingNotification({
      notificationProps: {
        id: "delete-client",
        title: "Удаление клиента",
      },
    });

    deleteСlient(id);
  };

  const openConfirmDeleteModal = (id: string) => {
    openConfirmModal({
      title: "Вы уверены, что хотите удалить клиента?",
      labels: { confirm: "Удалить", cancel: "Отмена" },
      onCancel: () => console.log("Cancel"),
      onConfirm: () => handleDeleteClient(id),
    });
  };

  const columns: DataTableColumn<IClient>[] = [
    {
      accessor: "createdAt",
      title: "Дата рег-ции",
      render: ({ createdAt }) => (
        <Text size="xs">
          {formatDateWithTime(createdAt, { showTime: true }) ?? "-"}
        </Text>
      ),
    },
    {
      accessor: "roleName",
      title: "Тип",
      render: ({ roleName }) => <Text size="xs">{roleName ?? "-"}</Text>,
    },
    {
      accessor: "fullName",
      title: "ФИО",
      render: ({ fullName }) => <Text size="xs">{fullName ?? "-"}</Text>,
    },
    {
      accessor: "personalAccountNumber",
      title: "Номер лиц.счета",
      render: ({ personalAccountNumber }) => (
        <Text size="xs">{personalAccountNumber ?? "-"}</Text>
      ),
    },
    {
      accessor: "phoneNumber",
      title: "Телефон",
      render: ({ phoneNumber }) => (
        <Text size="xs">
          {phoneNumber ? convertToMyPhoneNumberType(phoneNumber) : "-"}
        </Text>
      ),
    },
    {
      accessor: "email",
      title: "Email",
      render: ({ email }) => <Text size="xs">{email ?? "-"}</Text>,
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

    {
      accessor: "id",
      title: "Действия",
      width: 150,

      render: (client: IClient) => (
        <OptionsMenuButton
          menuItems={
            <>
              <Menu.Item
                leftSection={<IconPencil size={14} />}
                component={Link}
                passHref
                href={`clients/${client.id}?role=${client.roleName}`}
              >
                Редактировать
              </Menu.Item>
              <Menu.Item
                leftSection={<IconTrash size={14} />}
                onClick={() => openConfirmDeleteModal(client.id)}
              >
                Удалить
              </Menu.Item>
            </>
          }
        />
      ),
    },
  ];
  return columns;
};
