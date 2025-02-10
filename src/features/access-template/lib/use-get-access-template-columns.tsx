import {
  formatDateWithTime,
  OptionsMenuButton,
  showErrorNotification,
  showLoadingNotification,
  showSuccessNotification,
} from "@/shared";
import { IconTrash } from "@tabler/icons-react";
import { IAccessTemplate } from "@/shared/types/access-template";
import { Center, Menu } from "@mantine/core";
import { IconPencil } from "@tabler/icons-react";
import { DataTableColumn } from "mantine-datatable";
import Link from "next/link";
import { openConfirmModal } from "@mantine/modals";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteAccessTemplateById } from "@/entities/access-template/api/access-template-api";

export const useGetAccessTemplateColumns = () => {
  const queryClient = useQueryClient();

  const { mutate: deleteAccessTemplate } = useMutation({
    mutationKey: ["delete-access-template"],
    mutationFn: deleteAccessTemplateById,
    onSuccess: () => {
      showSuccessNotification({
        updateId: "delete-access-template",
        notificationProps: {
          title: "Шаблон успешно удален",
        },
      });
      queryClient.invalidateQueries({ queryKey: ["access-templates"] });
    },
    onError: (error) => {
      showErrorNotification({
        updateId: "delete-access-template",
        notificationProps: {
          title: "Ошибка при удалении шаблона",
          message: error.message ?? "Не удалось удалить шаблон",
        },
      });
    },
  });

  const handleDeleteAccessTemplate = async (id: string) => {
    showLoadingNotification({
      notificationProps: {
        id: "delete-access-template",
        title: "Удаление шаблона",
      },
    });

    await deleteAccessTemplate(id);
  };

  const openConfirmDeleteModal = (id: string) => {
    openConfirmModal({
      title: "Вы уверены, что хотите удалить шаблона?",
      labels: { confirm: "Удалить", cancel: "Отмена" },
      onCancel: () => console.log("Cancel"),
      onConfirm: () => handleDeleteAccessTemplate(id),
    });
  };

  const tableColumns: DataTableColumn<IAccessTemplate>[] = [
    {
      accessor: "createdAt",
      title: "Дата создания",
      render: (template: IAccessTemplate) =>
        formatDateWithTime(template.createdAt),
    },
    { accessor: "name", title: "Название шаблона" },
    {
      accessor: "id",
      title: "Действия",
      width: 150,

      render: (template: IAccessTemplate) => (
        <OptionsMenuButton
          menuItems={
            <>
              <Menu.Item
                leftSection={<IconPencil size={14} />}
                component={Link}
                passHref
                href={`access-template/${template.id}`}
              >
                Редактировать
              </Menu.Item>
              <Menu.Item
                leftSection={<IconTrash size={14} />}
                onClick={() => openConfirmDeleteModal(template.id.toString())}
              >
                Удалить
              </Menu.Item>
            </>
          }
        />
      ),
    },
  ];

  return tableColumns;
};
