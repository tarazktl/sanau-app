import { ContextModalProps } from "@mantine/modals";

import { MODAL_ID_ADD_ATTACHMENT } from "@/shared/global-id/modal-id.constants";
import { useParams, useRouter } from "next/navigation";
import {
  ActionIcon,
  Box,
  Button,
  FileButton,
  Group,
  InputBase,
  Stack,
  TextInput,
  Text,
} from "@mantine/core";
import { DatePickerInput, DateValue } from "@mantine/dates";
import {
  AcceptedImageMimeTypes,
  ACTIVE_SELECTED_METER_ID,
  FileDropzone,
  ImagePreview,
  showErrorNotification,
  showLoadingNotification,
  showSuccessNotification,
} from "@/shared";
import { IconFileText, IconUpload, IconX } from "@tabler/icons-react";
import { IMaskInput } from "react-imask";
import { useQueryState } from "nuqs";
import { ATTACHMENT_TYPE } from "@/entities/meter-attachment/lib/segmented-control-query";
import { ChangeEvent, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  uploadDocument,
  uploadPhoto,
} from "@/entities/meter-attachment/api/meter-attachment-api";
import { useForm } from "@mantine/form";

export interface UploadAttachmentProps {
  onClose?: () => void;
  storeId?: string;
}

export type UploadAttachmentModalProps = {
  formProps?: UploadAttachmentProps;
};
function UploadAttachmentModalComponent({
  context,
  id: modalId,
}: ContextModalProps<UploadAttachmentModalProps>) {
  const closeModal = () => context.closeModal(modalId);

  const onClose = () => {
    closeModal();
  };

  const [attachmentType] = useQueryState(ATTACHMENT_TYPE, {
    defaultValue: "image",
  });
  const [activeSelectedMeterId] = useQueryState(ACTIVE_SELECTED_METER_ID, {
    defaultValue: "",
  });

  const { meterType } = useParams();

  const [customUrl, setCustomUrl] = useState<string | null>(null);

  const resetRef = useRef<() => void>(null);
  const queryClient = useQueryClient();

  const { mutateAsync: uploadPhotoMutation } = useMutation({
    mutationKey: ["image-table", activeSelectedMeterId],
    mutationFn: uploadPhoto,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["image-table", activeSelectedMeterId],
      });
    },
  });

  const form = useForm<{
    name: string;
    dateTime: DateValue | undefined;
    meterValue: string;
    file: File | null;
  }>({
    initialValues: {
      name: "",
      dateTime: new Date(),
      meterValue: "",
      file: null,
    },
  });

  const { mutateAsync: uploadDocumentMutation } = useMutation({
    mutationKey: ["document-table", activeSelectedMeterId],
    mutationFn: uploadDocument,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["document-table", activeSelectedMeterId],
      });
      showSuccessNotification({
        updateId: "upload-document",
        notificationProps: {
          title: "Документ успешно загружен",
          message: "Документ успешно загружен",
        },
      });
    },
    onError: (error) => {
      showErrorNotification({
        updateId: "upload-document",
        notificationProps: {
          title: "Ошибка загрузки документа",
          message: error.message ?? "Не удалось загрузить документ",
        },
      });
    },
  });

  const onChangeFile = (file: File | null) => {
    if (!file) {
      return;
    }

    const url = URL.createObjectURL(file);
    form.setFieldValue("file", file);
    setCustomUrl(url);
  };

  const clearFile = () => {
    resetRef.current?.();
    form.setFieldValue("file", null);
  };

  const handleSubmit = form.onSubmit(async (values) => {
    if (!values.file) {
      return;
    }

    showLoadingNotification({
      notificationProps: {
        id: "upload-photo",
        title: "Загрузка фото",
        message: "Загрузка фото...",
      },
    });

    const { name, dateTime, meterValue, file } = values;

    const totalFLoatNumber = meterValue.replace(",", ".").replace(/\s/g, "");

    let res = null;

    if (attachmentType === "image") {
      await uploadPhotoMutation({
        file,
        id: activeSelectedMeterId,
        dateTime: dateTime ? new Date(dateTime).toISOString() : null,
        total: parseFloat(totalFLoatNumber) ?? null,
      });
    } else {
      await uploadDocumentMutation({
        file,
        id: activeSelectedMeterId,
        dateTime: dateTime ? new Date(dateTime).toISOString() : null,
        name: name,
      });
    }

    onClose();
  });

  return (
    <Box component="form" onSubmit={handleSubmit}>
      {attachmentType === "document" && (
        <Group align="center" mb="md">
          <TextInput
            w={"48%"}
            label="Наименование"
            placeholder="Введите наименование"
            {...form.getInputProps("name")}
          />

          <DatePickerInput
            popoverProps={{
              withinPortal: true,
            }}
						valueFormat="DD.MM.YYYY"
            placeholder="Дата"
            label="Выберите дату"
            w={"48%"}
            {...form.getInputProps("dateTime")}
          />
        </Group>
      )}

      <Box mb="md">
        {attachmentType === "image" ? (
          <>
            {form.values.file ? (
              <ImagePreview
                accept={AcceptedImageMimeTypes.join(",")}
                width={425}
                height={250}
                url={customUrl ?? null}
                onChangeFile={onChangeFile}
              />
            ) : (
              <FileDropzone
                width={425}
                height={250}
                hasText
                accept={AcceptedImageMimeTypes}
                onFileChange={onChangeFile}
              />
            )}{" "}
          </>
        ) : (
          <>
            {form.values.file ? (
              <>
                <Group justify="spase-between" mt="md" align="center">
                  <Group gap="xs">
                    <Box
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
                      <IconFileText size={20} />
                    </Box>
                    <Stack gap={0} align="flex-start">
                      <Text maw={300} truncate size="sm">
                        {form.values.file.name}
                      </Text>
                      <Text size="xs" c="dimmed">
                        {form.values.file.type}
                      </Text>
                    </Stack>
                  </Group>

                  <ActionIcon variant="light">
                    <IconX size={22} onClick={clearFile} />
                  </ActionIcon>
                </Group>
              </>
            ) : (
              <FileButton
                resetRef={resetRef}
                onChange={onChangeFile}
                accept="application/*"
              >
                {(props) => (
                  <Button
                    style={{
                      background: "#000",
                    }}
                    fullWidth
                    leftSection={<IconUpload size={22} />}
                    {...props}
                  >
                    Загрузите документ
                  </Button>
                )}
              </FileButton>
            )}{" "}
          </>
        )}
      </Box>

      {attachmentType === "image" && (
        <Group align="center" mb="lg">
          <MaskedTextInput
            w={"48%"}
            label={`Показание ${
              meterType === 'warm' ? 'ГДж/ГКал/МВт*ч' : meterType === "gas" || meterType === "water" ? "м3" : "кВт*ч"
            }`}
            placeholder="Введите показание"
            {...form.getInputProps("meterValue")}
            onInput={(event: ChangeEvent<HTMLInputElement>) => {
              const value = event.target.value;
              form.setFieldValue("meterValue", value);
            }}
            onChange={() => {}}
          />

          <DatePickerInput
            placeholder="Дата"
            label="Выберите дату"
						valueFormat="DD.MM.YYYY"
            popoverProps={{
              withinPortal: true,
            }}
            w={"48%"}
            {...form.getInputProps("dateTime")}
          />
        </Group>
      )}

      <Group grow>
        <Button variant="default" onClick={onClose}>
          Отмена
        </Button>
        <Button type="submit" variant="filled">
          Сохранить
        </Button>
      </Group>
    </Box>
  );
}

const MaskedTextInput = InputBase.withProps({
  component: IMaskInput,
  mask: [
    {
      mask: "num",
      blocks: {
        num: {
          mask: Number,
          thousandsSeparator: " ",
        },
      },
    },
  ],
});

export const UploadAttachmentModal = {
  id: MODAL_ID_ADD_ATTACHMENT,
  Component: UploadAttachmentModalComponent,
} as const;
