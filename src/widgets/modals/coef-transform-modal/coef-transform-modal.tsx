import { ContextModalProps } from "@mantine/modals";

import {
  MODAL_ID_ADD_ATTACHMENT,
  MODAL_ID_COEF_TRANSFORM,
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
  TextInputProps,
  Checkbox,
  NumberInput,
} from "@mantine/core";
import { DatePickerInput, DateValue } from "@mantine/dates";
import {
  AcceptedImageMimeTypes,
  ACTIVE_SELECTED_METER_ID,
  FileDropzone,
  ImagePreview,
  SELECTED_METER,
  showErrorNotification,
  showLoadingNotification,
  showSuccessNotification,
} from "@/shared";

import { IMaskInput, IMaskInputProps, IMaskMixin } from "react-imask";
import { parseAsInteger, useQueryState } from "nuqs";
import { ATTACHMENT_TYPE } from "@/entities/meter-attachment/lib/segmented-control-query";
import { ChangeEvent, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  uploadDocument,
  uploadPhoto,
} from "@/entities/meter-attachment/api/meter-attachment-api";
import { useForm } from "@mantine/form";
import { RenderTreeEdit } from "@/entities/configuration/render-tree";
import { updateFolder } from "@/entities/meter-management/api/meter-management-api";
import { useFolderStructureTreeStore } from "@/entities/meter-management/lib/config-structure-tree";
import { FolderStructure } from "@/entities/meter-management/types/meter-management-type";
import { updateCoefTransform } from "@/entities/meter-management/api/device-meter-api";

export interface CoefTransformModalProps {
  onClose?: () => void;
  id?: string;
  phaseCoeff1?: number | null;
  phaseCoeff2?: number | null;
  isMain?: boolean;
}

export type CoefTransformModalModalProps = {
  formProps?: CoefTransformModalProps;
};
function CoefTransformModalComponent({
  context,
  id: modalId,
  innerProps,
}: ContextModalProps<CoefTransformModalModalProps>) {
  const closeModal = () => context.closeModal(modalId);
  const { id, phaseCoeff1, phaseCoeff2, isMain } = innerProps.formProps || {};
  const [deviceTypeCode] = useQueryState("deviceType");

  const { addNode, updateNodeInTree } = useFolderStructureTreeStore();

  const onClose = () => {
    closeModal();
  };
  const form = useForm({
    initialValues: {
      phaseCoeff1: phaseCoeff1 ? phaseCoeff1 : "",
      phaseCoeff2: phaseCoeff2 ? phaseCoeff2 : "",
      isMain: isMain ?? false,
    },
  });

  const [pageNumber, setPageNumber] = useQueryState(
    "pageNumber",
    parseAsInteger.withDefault(1)
  );

  const [searchValue, setSearchValue] = useQueryState("searchValue", {
    defaultValue: "",
  });
  const [searchType, setSearchType] = useQueryState("searchType", {
    defaultValue: "title",
  });

  const [selectedMeter, setSelectedMeter] = useQueryState(SELECTED_METER, {
    defaultValue: "",
  });

  const queryClient = useQueryClient();

  const { mutate: updateCoefTransformMutation } = useMutation({
    mutationKey: ["updateCoefTransform"],
    mutationFn: updateCoefTransform,
    onSuccess: (data: any) => {
      showSuccessNotification({
        updateId: "update-coef-transform",
        notificationProps: {
          title: "Успешно",
          message: "Коэффициенты трансформации обновлены",
        },
      });

      queryClient.invalidateQueries({
        queryKey: [
          "meter-table-data",
          deviceTypeCode,
          selectedMeter,
          searchValue,
          searchType,
          pageNumber,
        ],
      });

      onClose();
    },
    onError: (error) => {
      showErrorNotification({
        updateId: "update-coef-transform",
        notificationProps: {
          title: "Ошибка",
          message: error.message ?? "Не удалось обновить коэффициенты трансформации",
        },
      });
    },
  });

  const handleSubmit = form.onSubmit(async (values) => {
    showLoadingNotification({
      notificationProps: {
        id: "update-coef-transform",
        title: "Обновление коэффициентов трансформации",
        message: "Пожалуйста, подождите...",
      },
    });

    await updateCoefTransformMutation({
      meterId: id ?? "",
      coef1: Number(values.phaseCoeff1),
      coef2: Number(values.phaseCoeff2),
      isMain: values.isMain,
    });
  });

  return (
    <Box component="form" onSubmit={handleSubmit}>
      <Checkbox
        mb="sm"
        label="Головной счетчик"
        checked={form.values.isMain}
        onChange={(e) => form.setFieldValue("isMain", e.target.checked)}
      />

      <NumberInput
        label="КТТ"
        placeholder="Введите КТТ"
        hideControls
        decimalSeparator=","
        required
        mb="sm"
        {...form.getInputProps("phaseCoeff1")}
      />

      <NumberInput
        label="КТН"
        placeholder="Введите КТН"
        decimalSeparator=","
        hideControls
        required
        {...form.getInputProps("phaseCoeff2")}
        mb="md"
      />
      <Group justify="flex-end">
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

export const CoefTransformModal = {
  id: MODAL_ID_COEF_TRANSFORM,
  Component: CoefTransformModalComponent,
} as const;
