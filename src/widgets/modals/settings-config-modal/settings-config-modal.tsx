import { ContextModalProps } from "@mantine/modals";

import {
  MODAL_ID_ADD_ATTACHMENT,
  MODAL_ID_CONFIG_SETTINGS,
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
import { ChangeEvent, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  uploadDocument,
  uploadPhoto,
} from "@/entities/meter-attachment/api/meter-attachment-api";
import { useForm } from "@mantine/form";
import { RenderTreeEdit } from "@/entities/configuration/render-tree";

export interface ConfigSettingsProps {
  onClose?: () => void;
}

export type ConfigSettingsModalProps = {
  formProps?: ConfigSettingsProps;
};
function ConfigSettingsModalComponent({
  context,
  id: modalId,
}: ContextModalProps<ConfigSettingsModalProps>) {
  const closeModal = () => context.closeModal(modalId);

  const onClose = () => {
    closeModal();
  };

  return <RenderTreeEdit key="config-structure-tree-modal-edit" isEditable />;
}

export const ConfigSettingsModal = {
  id: MODAL_ID_CONFIG_SETTINGS,
  Component: ConfigSettingsModalComponent,
} as const;
