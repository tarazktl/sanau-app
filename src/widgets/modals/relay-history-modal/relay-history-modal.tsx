import { ContextModalProps } from "@mantine/modals";
import { useQuery } from "@tanstack/react-query";

import {
  getDownloadHistoryById,
  getRelayHistoryById,
} from "@/entities/relay-history/api/relay-history-api";
import {
  showErrorNotification,
  showLoadingNotification,
  showSuccessNotification,
  StyledDataTable,
} from "@/shared";
import { useDefaultColumnsRelayModal } from "@/features/relay/lib/use-default-columns-modal";
import { MODAL_ID_RELAY_HISTORY } from "@/shared/global-id/modal-id.constants";
import { Button, Group } from "@mantine/core";
import { Box } from "@mantine/core";

export interface RelayHistoryProps {
  onClose?: () => void;
  storeId?: string;
  relayId?: string;
}

export type RelayHistoryModalProps = {
  formProps?: RelayHistoryProps;
};

function RelayHistoryModalComponent({
  context,
  id: modalId,
  innerProps,
}: ContextModalProps<RelayHistoryModalProps>) {
  const closeModal = () => context.closeModal(modalId);

  const onClose = () => {
    closeModal();
  };

  const { relayId } = innerProps.formProps ?? {};
  const key = "dynamic-relay-columns-modal";

  const { data: relayHistoryModal, isLoading } = useQuery({
    queryKey: ["relay-history-modal", relayId],
    queryFn: () => getRelayHistoryById(relayId as string),
  });

  const onDownload = async () => {
    showLoadingNotification({
      notificationProps: {
        id: "download-file",
        title: "Скачивание файла",
      },
    });

    try {
      if (relayId) {
        const res = await getDownloadHistoryById(relayId);
        if (res) {
          const url = window.URL.createObjectURL(new Blob([res]));
          const link = document.createElement("a");
          link.href = url;
          link.setAttribute("download", "file.xlsx");
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }

        showSuccessNotification({
          updateId: "download-file",
          notificationProps: {
            title: "Файл скачан",
          },
        });
      } else {
        throw new Error("Relay ID is undefined");
      }
    } catch (error) {
      showErrorNotification({
        updateId: "download-file",
        notificationProps: {
          title: "Ошибка при скачивании файла",
        },
      });
    }
  };

  const columns = useDefaultColumnsRelayModal();

  return (
    <Box>
      <StyledDataTable
        columns={columns}
        records={relayHistoryModal ?? []}
        borderRadius="xs"
        style={{
          height: "calc(100vh - 290px)",
        }}
        withBorder
        recordsPerPage={10}
        fetching={isLoading}
        highlightOnHover
        storeColumnsKey={key}
      />
      <Group justify="right" mt="md">
        <Button onClick={onDownload}>Скачать</Button>
      </Group>
    </Box>
  );
}

export const RelayHistoryModal = {
  id: MODAL_ID_RELAY_HISTORY,
  Component: RelayHistoryModalComponent,
} as const;
