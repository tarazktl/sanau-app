import { ContextModalProps } from "@mantine/modals";

import {
  MODAL_ID_ADD_ATTACHMENT,
  MODAL_ID_CONFIG_SETTINGS,
  MODAL_ID_CREATE_FOLDER,
  MODAL_ID_CREATE_METER,
} from "@/shared/global-id/modal-id.constants";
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
  Select,
  PasswordInput,
} from "@mantine/core";
import { DatePickerInput, DateValue } from "@mantine/dates";

import { IconFileText, IconUpload, IconX } from "@tabler/icons-react";
import { IMaskInput } from "react-imask";
import { useQueryState } from "nuqs";
import { ATTACHMENT_TYPE } from "@/entities/meter-attachment/lib/segmented-control-query";
import { ChangeEvent, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  uploadDocument,
  uploadPhoto,
} from "@/entities/meter-attachment/api/meter-attachment-api";
import { useForm } from "@mantine/form";
import { RenderTreeEdit } from "@/entities/configuration/render-tree";

import { useFolderStructureTreeStore } from "@/entities/meter-management/lib/config-structure-tree";
import {
  CreateMeterType,
  FolderStructure,
} from "@/entities/meter-management/types/meter-management-type";
import {
  createMeter,
  getAlphaMeterTypes,
  getConnectionTypes,
} from "@/entities/meter-management/api/device-meter-api";
import {
  showLoadingNotification,
  showSuccessNotification,
  TReactFC,
} from "@/shared";
import { showErrorNotification } from "@/shared";

export interface CreateMeterProps {
  data: CreateMeterType;
}

export type CreateMeterModalProps = {
  formProps?: CreateMeterProps;
};
function CreateMeterModalComponent({
  context,
  id: modalId,
  innerProps,
}: ContextModalProps<CreateMeterModalProps>) {
  const closeModal = () => context.closeModal(modalId);
  const { data } = innerProps.formProps || {};
  const [deviceTypeCode] = useQueryState("deviceType");

  const {
    alphaType,
    connectionType,
    deviceId,
    folderId,
    ip,
    password,
    port,
    serial,
    type,
  } = data || {};

  const { addNode, updateNodeInTree } = useFolderStructureTreeStore();

  const onClose = () => {
    closeModal();
  };

  const queryClient = useQueryClient();

  if (!innerProps.formProps?.data) {
    return null;
  }

  return (
    <CreateMeterModalForm onClose={onClose} formProps={innerProps.formProps} />
  );
}

export const CreateMeterModalForm: TReactFC<{
  formProps: CreateMeterProps;
  onClose: () => void;
}> = ({ formProps, onClose }) => {
  const {
    alphaType,
    connectionType,
    deviceId,
    folderId,
    ip,
    password,
    port,
    serial,
    type,
    deviceTypeCode,
  } = formProps.data || {};

  const { data: alphaMeterTypes } = useQuery({
    queryKey: ["alphaMeterTypes"],
    queryFn: getAlphaMeterTypes,
  });

  const queryClient = useQueryClient();

  const { data: connectionTypes } = useQuery({
    queryKey: ["connectionTypes"],
    queryFn: () => getConnectionTypes({ alphaType: form.values.alphaType }),
  });

  const {
    mutate: createMeterMutation,
    isSuccess,
    isPending,
  } = useMutation({
    mutationKey: ["CreateMeter"],
    mutationFn: createMeter,
    onSuccess: (data: any) => {
      showSuccessNotification({
        updateId: "create-folder",
        notificationProps: {
          title: "Успешно",
          message: "Папка создана",
        },
      });
      queryClient.invalidateQueries({
        queryKey: ["meter-management-tree", deviceTypeCode],
      });
      onClose();
    },
    onError: (error) => {
      showErrorNotification({
        updateId: "create-folder",
        notificationProps: {
          title: "Ошибка",
          message: error.message,
        },
      });
    },
  });

  const form = useForm({
    initialValues: {
      alphaType: "",
      connectionType: "",
      deviceId: "",
      deviceTypeCode: "",
      folderId: "",
      ip: "",
      password: "",
      port: "",
      serial: "",
      type: "",
    },
  });

  const handleSubmit = form.onSubmit(async (values) => {
    console.log("values", values);

    showLoadingNotification({
      notificationProps: {
        id: "create-meter",
        title: "Создание счетчика",
        message: "Пожалуйста, подождите...",
      },
    });

    await createMeterMutation({
      ...values,
      deviceTypeCode,
    });
  });

  return (
    <Box component="form" onSubmit={handleSubmit}>
      <Stack mb="md" gap="xs">
        {serial && (
          <TextInput
            label="Серийный номер"
            placeholder="Введите серийный номер"
            {...form.getInputProps("serial")}
          />
        )}
        {deviceId && (
          <TextInput
            label="Идентификатор счетчика"
            placeholder="Введите идентификатор счетчика"
            {...form.getInputProps("deviceId")}
          />
        )}
        {ip && (
          <TextInput
            label="IP-адрес"
            placeholder="Введите IP-адрес"
            {...form.getInputProps("ip")}
          />
        )}
        {port && (
          <TextInput
            label="Порт"
            placeholder="Введите порт"
            {...form.getInputProps("port")}
          />
        )}
        {password && (
          <PasswordInput
            label="Пароль"
            placeholder="Введите пароль"
            {...form.getInputProps("password")}
          />
        )}
        {type && (
          <Select
            label="Тип счетчика"
            placeholder="Выберите тип счетчика"
            data={[
              {
                value: "ONE_PHASE",
                label: "Однофазный",
              },
              {
                value: "THREE_PHASE",
                label: "Трехфазный",
              },
            ]}
            {...form.getInputProps("type")}
          />
        )}
        {alphaType && (
          <Select
            label="Тип счетчика"
            placeholder="Выберите тип счетчика"
            data={alphaMeterTypes?.types.map((type) => ({
              label: type,
              value: type,
            }))}
            {...form.getInputProps("alphaType")}
          />
        )}
        {connectionType && form.values.alphaType !== "AS220" && (
          <Select
            label="Тип соединения"
            placeholder="Выберите тип соединения"
            data={connectionTypes?.types.map((type) => ({
              label: type,
              value: type,
            }))}
            {...form.getInputProps("connectionType")}
          />
        )}
      </Stack>
      <Group justify="flex-end">
        <Button type="button" variant="default" onClick={onClose}>
          Отменить
        </Button>
        <Button type="submit" loading={isPending}>
          {isPending ? "Создание..." : "Создать"}
        </Button>
      </Group>
    </Box>
  );
};

export const CreateMeterModal = {
  id: MODAL_ID_CREATE_METER,
  Component: CreateMeterModalComponent,
} as const;
