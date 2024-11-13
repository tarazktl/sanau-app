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
import { NumberFormatter, Text, Image, ActionIcon, Box } from "@mantine/core";
import { PhotoProvider, PhotoView } from "react-photo-view";
import { IconDownload, IconTrash } from "@tabler/icons-react";
import { openConfirmModal } from "@mantine/modals";
import { deleteAttachment } from "@/entities/meter-attachment/api/meter-attachment-api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useQueryState } from "nuqs";
import Link from "next/link";

export const useGetDocumentsColumns = () => {
  const [activeSelectedMeterId] = useQueryState(ACTIVE_SELECTED_METER_ID);
  const queryClient = useQueryClient();

  const { mutate } = useMutation({
    mutationKey: ["document-table", activeSelectedMeterId],
    mutationFn: deleteAttachment,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["document-table", activeSelectedMeterId],
      });
    },
  });

  const onDelete = async (documentId: string) => {
    showLoadingNotification({
      notificationProps: {
        id: "delete-photo",
        title: "Удаление документа",
        message: "Удаление документа...",
      },
    });

    try {
      await mutate({
        id: documentId,
      });
      showSuccessNotification({
        updateId: "delete-photo",
        notificationProps: {
          title: "Документ удален",
          message: "Документ успешно удален",
        },
      });
    } catch (error) {
      console.log(error);
      showErrorNotification({
        updateId: "delete-photo",
        notificationProps: {
          title: "Ошибка удаления документа",
          message: "Произошла ошибка при удалении документа",
        },
      });
    }
  };

  const onConfirmDelete = (structureId: string) => {
    openConfirmModal({
      title: "Удалить документ",
      children: "Вы уверены, что хотите удалить документ?",
      onConfirm: () => onDelete(structureId),
      labels: {
        cancel: "Отмена",
        confirm: "Удалить",
      },
    });
  };

  const documentColumns = [
    {
      accessor: "createdAt",
      title: "Дата создания",
      render: (record) => {
        return record.dateTime ? formatDateWithTime(record.dateTime) : "";
      },
    },
    {
      accessor: "name",
      title: "Наименование документа",
      render: (record) => {
        return record.name ? <Text>{record.name}</Text> : "";
      },
    },
    {
      accessor: "url",
      title: "Скачать",
      render: (record) => {
        return (
          <>
            <Box
              component={Link}
              target="_blank"
              passHref
              href={record.imageUrl}
              download={record.name}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 40,
                height: 40,
                borderRadius: 50,
                color: "white",
                backgroundColor: "gray",
              }}
            >
              <IconDownload size={22} />
            </Box>
          </>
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

  return documentColumns;
};
