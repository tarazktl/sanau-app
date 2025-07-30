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
  Alert,
} from "@mantine/core";
import { DatePickerInput, DateValue } from "@mantine/dates";

import { IconFileText, IconUpload, IconX } from "@tabler/icons-react";
import { IMaskInput } from "react-imask";
import { useQueryState } from "nuqs";
import { ATTACHMENT_TYPE } from "@/entities/meter-attachment/lib/segmented-control-query";
import { ChangeEvent, useEffect, useRef, useState } from "react";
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
  updateMeter,
} from "@/entities/meter-management/api/device-meter-api";
import {
  showLoadingNotification,
  showSuccessNotification,
  TReactFC,
} from "@/shared";
import { showErrorNotification } from "@/shared";
import { match } from "assert";
import { useSubscription } from "react-stomp-hooks";

interface WsSocketResponse {
  message: string;
  status: string;
  time: string;
  token: string | null;
  topic: string;
}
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

  const form = useForm({
    initialValues: {
      alphaType: "",
      connectionType: "",
      deviceId: "",
      deviceTypeCode: deviceTypeCode,
      folderId: "",
      ip: "",
      password: "",
      port: "",
      serial: "",
      type: "",
    },
  });

  const { data: alphaMeterTypes } = useQuery({
    queryKey: ["alphaMeterTypes"],
    queryFn: getAlphaMeterTypes,
    enabled: deviceTypeCode === "alpha",
  });

  const [socketData, setSocketData] = useState<WsSocketResponse | null>(null); // Declare socketData state variable and setSocketData function
  const [subscribed, setSubscribed] = useState(false);

  const queryClient = useQueryClient();

  const { data: connectionTypes } = useQuery({
    queryKey: ["connectionTypes", form.values.alphaType],
    queryFn: () => getConnectionTypes({ alphaType: form.values.alphaType }),
    //enabled: form.values.alphaType === "AS220",
  });

  const {
    mutate: updateMeterMutation,
    isSuccess,
    isPending,
  } = useMutation({
    mutationKey: ["CreateMeter"],
    mutationFn: updateMeter,
    onSuccess: (data: any) => {
      showSuccessNotification({
        updateId: "create-meter",
        notificationProps: {
          title: "Успешно",
          message: socketData?.message ?? "Счетчик создан",
        },
      });
      queryClient.invalidateQueries({
        queryKey: ["meter-management-tree", deviceTypeCode],
      });

      onClose();
    },
    onError: (error) => {
      setSubscribed(false);
      showErrorNotification({
        updateId: "create-meter",
        notificationProps: {
          title: "Ошибка",
          message: error.message ?? "Не удалось создать счетчик",
        },
      });
    },
  });

  useSubscription(
    subscribed ? [`/topic/${form.values.ip}:${form.values.port}`] : [],
    (message) => {
      console.log(message);
      setSocketData(JSON.parse(message.body) as WsSocketResponse);
    }
  );

  console.log("socketData = ", socketData);

  const handleSubmit = form.onSubmit(async (values) => {
    showLoadingNotification({
      notificationProps: {
        id: "create-meter",
        title: "Создание счетчика",
        message: socketData?.message ?? "Пожалуйста, подождите...",
      },
    });

    setSubscribed(true);

    if (deviceTypeCode === "network") {
      await updateMeterMutation({
        folderId: formProps.data.folderId,
      });
    } else {
      await updateMeterMutation({
        ...values,
        folderId: formProps.data.folderId,
      });
    }
  });

  useEffect(() => {
    if (!socketData) return;

    if (socketData.status === "200") {
      showLoadingNotification({
        updateId: "create-meter",
        notificationProps: {
          message: socketData?.message,
        },
      });
    }
    if (socketData.status === "409") {
      showErrorNotification({
        updateId: "create-meter",
        notificationProps: {
          message: "Счетчик не найден",
        },
      });
    }
    if (socketData.status === "201") {
      showSuccessNotification({
        updateId: "add-meter-uspd",
        notificationProps: {
          message: "Счетчик успешно добавлен",
        },
      });
    }
  }, [socketData]);

  return (
    <Box component="form" onSubmit={handleSubmit}>
      {deviceTypeCode === "network" && (
        <Alert color="red">
          Запустите обновление данных базовых станций и подключенных счетчиков в
          сети LoRaWAN, чтобы получить актуальную информацию о состоянии
          устройств, их активности и переданных данных.
        </Alert>
      )}
      <Stack mb="md" gap="xs">
        {serial && (
          <TextInput
            label="Серийный номер"
            required
            placeholder="Введите серийный номер"
            {...form.getInputProps("serial")}
          />
        )}
        {deviceId && (
          <TextInput
            label={deviceTypeCode === "gprs" ? "Серийный номер счетчика " : "Идентификатор устройства"}
            placeholder={deviceTypeCode === "gprs" ? "Введите серийный номер счетчика" : "Введите идентификатор устройства"}
            {...form.getInputProps("deviceId")}
          />
        )}
        {ip && (
          <TextInput
            label="IP-адрес"
            required
            placeholder="Введите IP-адрес"
            {...form.getInputProps("ip")}
          />
        )}
        {port && (
          <TextInput
            label="Порт"
            required
            placeholder="Введите порт"
            {...form.getInputProps("port")}
          />
        )}
        {password && (
          <PasswordInput
            label="Пароль"
            required
            placeholder="Введите пароль"
            {...form.getInputProps("password")}
          />
        )}
        {type && (
          <Select
            label="Тип счетчика по фазе"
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
            label="Тип счетчика Alpha "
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
            data={connectionTypes?.connectionTypes ? connectionTypes?.connectionTypes.map((type) => ({
              label: type.text,
              value: type.name,
            })) : []}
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
