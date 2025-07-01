import { ContextModalProps } from "@mantine/modals";

import {
  MODAL_ID_ADD_ATTACHMENT,
  MODAL_ID_CONFIG_SETTINGS,
  MODAL_ID_EDIT_DEVICE_IP,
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
import { parseAsInteger, parseAsString, useQueryState, useQueryStates } from "nuqs";
import { ATTACHMENT_TYPE } from "@/entities/meter-attachment/lib/segmented-control-query";
import { ChangeEvent, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  uploadDocument,
  uploadPhoto,
} from "@/entities/meter-attachment/api/meter-attachment-api";
import { useForm, zodResolver } from "@mantine/form";
import { RenderTreeEdit } from "@/entities/configuration/render-tree";
import { editDeviceIpGroup } from "@/entities/meter-management/api/device-meter-api";
import { z } from "zod";

export interface EditDeviceIpProps {
  onClose?: () => void;
  deviceId: string;
  deviceType: "uspd" | "alpha" | "gprs";
  oldIp: string;
}

export type EditDeviceIpModalProps = {
  formProps?: EditDeviceIpProps;
};
function EditDeviceIpModalComponent({
  context,
  id: modalId,
  innerProps
}: ContextModalProps<EditDeviceIpModalProps>) {
  const closeModal = () => context.closeModal(modalId);
  const queryClient = useQueryClient();
  const {deviceId, deviceType, oldIp} = innerProps?.formProps || {};

  const [queryParams] = useQueryStates({
    pageNumber: parseAsInteger,
    searchValue: parseAsString,
    selectedStructure: parseAsString,
    searchType: parseAsString,
  })

  const {mutate: editDeviceIp} = useMutation({
    mutationFn: editDeviceIpGroup,
    onSuccess: () => {
      showSuccessNotification({
        updateId: 'update-device-ip',
        notificationProps:{
          title: 'IP успешно изменен',
          message: 'IP успешно изменен',
        }
      })
      queryClient.invalidateQueries({ queryKey: ['meter-table-data', 
        deviceType, 
        queryParams.selectedStructure,
        queryParams.searchValue, 
        queryParams.searchType, 
        queryParams.pageNumber
      ] });
      closeModal();
      
    },
    onError: (error) => {
      showErrorNotification({
        updateId: 'update-device-ip',
        notificationProps:{
          title: 'Ошибка при изменении IP',
          message: error.message ?? 'Ошибка при изменении IP',
        }
      })
    },
  })

  const validateSchema = z.object({
    ip: z.string().min(1, 'IP не может быть пустым'),
  });

  const form = useForm({
    initialValues: {
      ip: '',
    },
    validate: zodResolver(validateSchema),
  });

  const onClose = () => {
    closeModal();
  };

  const onSubmit = form.onSubmit((values) => {
    showLoadingNotification({
     
      notificationProps:{
        id: 'update-device-ip',
        title: 'Изменение IP',
        message: 'Изменение IP',
      }
    })
    editDeviceIp({
      id: deviceId || '',
      ip: values.ip,
      deviceType: deviceType || 'uspd',
    })
  })

  return <Box component="form" onSubmit={onSubmit}>
      <Stack gap='xs' mb='md'>
        <TextInput label="Старый IP" value={oldIp} disabled />
        <TextInput label="Новый IP" placeholder="Введите новый IP" {...form.getInputProps('ip')} />
        
      </Stack>
   
    <Group justify="flex-end" wrap="nowrap">
      <Button fullWidth variant="outline" onClick={onClose}>Отменить</Button>
      <Button fullWidth type="submit">Изменить IP</Button>
    </Group>
  </Box>
}

export const EditDeviceIpModal = {
  id: MODAL_ID_EDIT_DEVICE_IP,
  Component: EditDeviceIpModalComponent,
} as const;
