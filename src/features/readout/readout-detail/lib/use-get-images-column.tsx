import {
  ACTIVE_SELECTED_METER_ID,
  formatDateWithTime,
  showErrorNotification,
  showLoadingNotification,
  showSuccessNotification,
} from "@/shared";
import { useDrawerStore } from "./drawer-store";
import { DataTableColumn } from "mantine-datatable";
import { MeterAttachment } from "@/entities/meter-attachment/types/meter-attachment-type";
import { NumberFormatter, Text, Image, ActionIcon } from "@mantine/core";
import { PhotoProvider, PhotoView } from "react-photo-view";
import { IconTrash } from "@tabler/icons-react";
import { openConfirmModal } from "@mantine/modals";
import { deleteAttachment } from "@/entities/meter-attachment/api/meter-attachment-api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useQueryState } from "nuqs";

export const useGetImagesColumns = () => {
  const [activeSelectedMeterId] = useQueryState(ACTIVE_SELECTED_METER_ID);
  const queryClient = useQueryClient();

  const { mutate } = useMutation({
    mutationKey: ["image-table", activeSelectedMeterId],
    mutationFn: deleteAttachment,
    onSuccess: () => {
      console.log("success");
      queryClient.invalidateQueries({
        queryKey: ["image-table", activeSelectedMeterId],
      });
    },
  });

  const onDelete = async (imageListId: string) => {
    showLoadingNotification({
      notificationProps: {
        id: "delete-photo",
        title: "Удаление фото",
        message: "Удаление фото...",
      },
    });

    try {
      await mutate({
        id: imageListId,
      });

      showSuccessNotification({
        updateId: "delete-photo",
        notificationProps: {
          title: "Фото удалено",
          message: "Фото успешно удалено",
        },
      });
    } catch (error) {
      console.log(error);
      showErrorNotification({
        updateId: "delete-photo",
        notificationProps: {
          title: "Ошибка удаления фото",
          message: "Произошла ошибка при удалении фото",
        },
      });
    }
  };

  const onConfirmDelete = (structureId: string) => {
    openConfirmModal({
      title: "Удалить фото",
      children: "Вы уверены, что хотите удалить фото?",
      onConfirm: () => onDelete(structureId),
      labels: {
        cancel: "Отмена",
        confirm: "Удалить",
      },
    });
  };

  const imageColumns = [
    {
      accessor: "createdAt",
      title: "Дата создания",
      render: (record) => {
        return record.dateTime ? formatDateWithTime(record.dateTime) : "";
      },
    },
    {
      accessor: "total",
      title: "Показание м3",
      render: (record) => {
        return (
          record.total && (
            <NumberFormatter
              thousandSeparator="."
              decimalSeparator=","
              value={record.total}
            />
          )
        );
      },
    },
    {
      accessor: "url",
      title: "Картинка",
      render: (record) => {
        return (
          <PhotoProvider easing={() => "ease-in-out"} speed={() => 200}>
            <PhotoView src={record.imageUrl} key={record.id}>
              <Image
                radius="xs"
                style={{
                  borderRadius: "5px",
                }}
                width={150}
                height={100}
                src={record.imageUrl.length > 0 ? record.imageUrl : null}
                alt={record.id}
              />
            </PhotoView>
          </PhotoProvider>
        );
      },
    },
    {
      accessor: "id",
      title: "Действия",
      render: (record) => {
        return (
          <ActionIcon onClick={() => onConfirmDelete(record.id)}>
            <IconTrash size={20} />
          </ActionIcon>
        );
      },
    },
  ] as DataTableColumn<MeterAttachment>[];

  return imageColumns;
};
