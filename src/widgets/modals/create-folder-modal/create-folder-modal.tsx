import { ContextModalProps } from "@mantine/modals";

import {
  MODAL_ID_ADD_ATTACHMENT,
  MODAL_ID_CONFIG_SETTINGS,
  MODAL_ID_CREATE_FOLDER,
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
import { ChangeEvent, useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  uploadDocument,
  uploadPhoto,
} from "@/entities/meter-attachment/api/meter-attachment-api";
import { useForm } from "@mantine/form";
import { RenderTreeEdit } from "@/entities/configuration/render-tree";
import {
  createFolder,
  updateFolder,
} from "@/entities/meter-management/api/meter-management-api";
import { useFolderStructureTreeStore } from "@/entities/meter-management/lib/config-structure-tree";
import { FolderStructure } from "@/entities/meter-management/types/meter-management-type";
import { useSubscription } from "react-stomp-hooks";

interface WsSocketResponse {
  message: string;
  status: string;
  time: string;
  token: string | null;
  topic: string;
}
export interface CreateFolderProps {
  onClose?: () => void;
  parentId?: string | null;
  parentName?: string | null;
  id?: string;
  currentNodeTitle?: string | null;
  currentNodePort?: string | null;
  currentNodeIp?: string | null;
  type?: "folder" | "concentrator";
}

export type CreateFolderModalProps = {
  formProps?: CreateFolderProps;
};
function CreateFolderModalComponent({
  context,
  id: modalId,
  innerProps,
}: ContextModalProps<CreateFolderModalProps>) {
  const closeModal = () => context.closeModal(modalId);
  const {
    parentId,
    parentName,
    id,
    currentNodeTitle,
    currentNodePort,
    currentNodeIp,
    type,
  } = innerProps.formProps || {};
  const [deviceTypeCode] = useQueryState("deviceType");

  const { addNode, updateNodeInTree } = useFolderStructureTreeStore();
  const [socketData, setSocketData] = useState<WsSocketResponse | null>(null); // Declare socketData state variable and setSocketData function
  const [subscribed, setSubscribed] = useState(false);
  const onClose = () => {
    closeModal();
  };

  const queryClient = useQueryClient();

  const { mutate: createFolderMutation } = useMutation({
    mutationKey: ["createFolder"],
    mutationFn: createFolder,
    onSuccess: (data: any) => {
      addNode({
        id: data.id,
        title: type === "folder" ? data.title : data.ip,
        parentId: data.parentId ?? null,
        type: type ?? "folder",
        port: data.port ?? form.values.port,
      });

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
      setSubscribed(false);
      showErrorNotification({
        updateId: "create-folder",
        notificationProps: {
          title: "Ошибка",
          message: error.message ?? "Не удалось создать папку",
        },
      });
    },
  });

  const { mutate: updateFolderMutation } = useMutation({
    mutationKey: ["updateFolder"],
    mutationFn: updateFolder,
    onSuccess: (data: any) => {
      console.log("data update", data);
      updateNodeInTree({
        id: id ?? "",
        title: type === "folder" ? data.title : form.values.ip,
        type: type ?? "folder",
        port: form.values.port ?? "",
      });

      showSuccessNotification({
        updateId: "update-folder",
        notificationProps: {
          title: "Успешно",
          message: "Папка обновлена",
        },
      });
      queryClient.invalidateQueries({
        queryKey: ["meter-management-tree", deviceTypeCode],
      });
      onClose();
    },
    onError: (error) => {
      showErrorNotification({
        updateId: "update-folder",
        notificationProps: {
          title: "Ошибка",
          message: error.message ?? "Не удалось обновить папку",
        },
      });
      setSubscribed(false);
    },
  });

  const form = useForm({
    initialValues: {
      title: currentNodeTitle ?? "",
      ip: currentNodeIp ?? "",
      port: currentNodePort ?? "",
    },
  });

  useSubscription(
    subscribed ? [`/topic/${form.values.ip}:${form.values.port}`] : [],
    (message) => {
      setSocketData(JSON.parse(message.body) as WsSocketResponse);
    }
  );

  const handleSubmit = form.onSubmit(async (values) => {
    console.log("values", values);

    showLoadingNotification({
      notificationProps: {
        id: id ? "update-folder" : "create-folder",
        title: id ? "Обновление папки" : "Создание папки",
        message: "Пожалуйста, подождите...",
      },
    });

    if (type === "concentrator") {
      setSubscribed(true);
    }

    if (id) {
      updateFolderMutation({
        id,
        title: values.title,
        type: type ?? "folder",
        parentId: parentId ?? null,
        deviceTypeCode: deviceTypeCode ?? "",
      });
    } else {
      await createFolderMutation({
        title: values.title,
        type: type ?? "folder",
        parentId: parentId ?? null,
        deviceTypeCode: deviceTypeCode ?? "",
        ip: values.ip,
        port: values.port,
      });
    }
  });

  useEffect(() => {
    if (!socketData) return;

    if (socketData.status === "200") {
      showLoadingNotification({
        updateId: "create-folder",
        notificationProps: {
          message: socketData?.message,
        },
      });
    }
    if (socketData.status === "409") {
      showErrorNotification({
        updateId: "create-folder",
        notificationProps: {
          message: "Концентратор не найден",
        },
      });
    }
    if (socketData.status === "201") {
      showSuccessNotification({
        updateId: "create-folder",
        notificationProps: {
          message: "Концентратор успешно добавлен",
        },
      });
    }
  }, [socketData]);

  return (
    <Box component="form" onSubmit={handleSubmit}>
      {parentName && (
        <TextInput
          label="Название родительской папки"
          value={parentName}
          mb="md"
          disabled
        />
      )}
      {type === "folder" && (
        <TextInput
          label="Название папки"
          placeholder="Название папки"
          {...form.getInputProps("title")}
          mb="md"
        />
      )}
      {type === "concentrator" && (
        <>
          <TextInput
            label="IP"
            placeholder="IP"
            {...form.getInputProps("ip")}
            mb="md"
          />
          <TextInput
            label="Порт"
            placeholder="Порт"
            {...form.getInputProps("port")}
            mb="md"
          />
        </>
      )}
      <Button fullWidth type="submit">
        Создать
      </Button>
    </Box>
  );
}

export const CreateFolderModal = {
  id: MODAL_ID_CREATE_FOLDER,
  Component: CreateFolderModalComponent,
} as const;
