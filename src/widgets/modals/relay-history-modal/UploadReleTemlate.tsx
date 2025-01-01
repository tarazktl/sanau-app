import { uploadExcell } from "@/entities/relay-history/api/relay-history-api";
import { MODAL_ID_RELAY_HISTORY_UPLOAD } from "@/shared/global-id/modal-id.constants";
import {
  showErrorNotification,
  showLoadingNotification,
  showSuccessNotification,
} from "@/shared/utils/notifications";
import {
  ActionIcon,
  Box,
  Button,
  FileButton,
  Group,
  Radio,
  Stack,
  Text,
} from "@mantine/core";
import { ContextModalProps } from "@mantine/modals";
import { IconFileText, IconUpload, IconX } from "@tabler/icons-react";
import { useState, useRef } from "react";

export interface RelayHistoryUploadModal {
  onClose?: () => void;
  storeId?: string;
}

export type RelayHistoryUploadModalProps = {
  formProps?: RelayHistoryUploadModal;
  deviceType?: string;
};

const RelayHistoryUploadModalComponent = ({
  context,
  id: modalId,
  innerProps,
}: ContextModalProps<RelayHistoryUploadModalProps>) => {
  const [file, setFile] = useState<File | null>(null);
  const [checkedValue, setCheckedValue] = useState<"relayOff" | "relayOn" | "">(
    ""
  );
  const resetRef = useRef<() => void>(null);
  const [error, setError] = useState<string | null>(null);

  const { deviceType } = innerProps;

  const onChangeFile = (file: File | null) => {
    if (file && file.size > 5 * 1024 * 1024) {
      alert("Размер файла превышает 5 MB.");
      return;
    }
    setFile(file);
  };

  const clearFile = () => {
    setFile(null);
    if (resetRef.current) {
      resetRef.current();
    }
  };

  const onSubmit = async () => {
    if (!file) {
      return;
    }
  
    if (!checkedValue || !deviceType) {
      setError("Необходимо выбрать действие и указать тип устройства.");
      return;
    }
  
    showLoadingNotification({
      notificationProps: {
        id: "upload-photo",
      },
    });
  
    try {
      await uploadExcell(file, deviceType, checkedValue);
  
      showSuccessNotification({
        updateId: "upload-photo",
      });
  
      onClose();
    } catch (error) {
      console.error(error);
      showErrorNotification({
        updateId: "upload-photo",
      });
    }
  };
  

  const onClose = () => {
    context.closeModal(modalId);
  };

  return (
    <Box>
      <Text mb="sm">Тип устройства: {deviceType || "Не указан"}</Text>
      {error && (
        <Text color="red" size="sm" mb="sm">
          {error}
        </Text>
      )}

      <Radio.Group
        value={checkedValue}
        onChange={(value) => setCheckedValue(value as "relayOff" | "relayOn")}
        mb="md"
        label="Действие"
        withAsterisk
      >
        <Group mt="xs">
          <Radio value="relayOff" label="Выключить" />
          <Radio value="relayOn" label="Включить" />
        </Group>
      </Radio.Group>

      <Box mb="md">
        {file ? (
          <Group justify="space-between" mt="md" align="center" wrap="nowrap">
            <Group gap="xs" wrap="nowrap">
              <Box
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 40,
                  height: 40,
                  borderRadius: "50%",
                  color: "white",
                  backgroundColor: "gray",
                }}
              >
                <IconFileText size={20} />
              </Box>
              <Stack gap={0} align="flex-start">
                <Text maw={300} truncate size="sm">
                  {file.name}
                </Text>
                <Text size="xs" color="dimmed">
                  {file.type}
                </Text>
              </Stack>
            </Group>
            <ActionIcon variant="light" onClick={clearFile}>
              <IconX size={22} />
            </ActionIcon>
          </Group>
        ) : (
          <FileButton
            resetRef={resetRef}
            onChange={onChangeFile}
            accept=".xlsx"
          >
            {(props) => (
              <Button
                fullWidth
                color="dark"
                leftSection={<IconUpload size={22} />}
                {...props}
              >
                Загрузите файл
              </Button>
            )}
          </FileButton>
        )}
      </Box>

      <Group grow>
        <Button variant="default" onClick={onClose}>
          Отмена
        </Button>
        <Button
          disabled={!file || !checkedValue}
          onClick={onSubmit}
          variant="filled"
        >
          Сохранить
        </Button>
      </Group>
    </Box>
  );
};

export const RelayHistoryUploadModal = {
  id: MODAL_ID_RELAY_HISTORY_UPLOAD,
  Component: RelayHistoryUploadModalComponent,
} as const;
