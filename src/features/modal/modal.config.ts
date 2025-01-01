import { UploadAttachmentModal } from "@/widgets/modals/create-shop/upload-attachment-modal";

import { OpenContextModal } from "@/shared/types";

import { styles } from "./modal-styles";
import { RelayHistoryModal } from "@/widgets/modals/relay-history-modal/relay-history-modal";
import { RelayHistoryUploadModal } from "@/widgets/modals/relay-history-modal/UploadReleTemlate";

export const globalModalList = {
  [UploadAttachmentModal.id]: UploadAttachmentModal.Component,
  [RelayHistoryModal.id]: RelayHistoryModal.Component,
  [RelayHistoryUploadModal.id]: RelayHistoryUploadModal.Component,
} as const;

export type AppModals = keyof typeof globalModalList;

type ModalDict = {
  [UploadAttachmentModal.id]: React.ComponentProps<
    typeof UploadAttachmentModal.Component
  >["innerProps"];
  [RelayHistoryModal.id]: React.ComponentProps<
    typeof RelayHistoryModal.Component
  >["innerProps"];
  [RelayHistoryUploadModal.id]: React.ComponentProps<
    typeof RelayHistoryUploadModal.Component
  >["innerProps"];
};

export type ModalInnerProps<T extends AppModals> = ModalDict[T];

export const APP_MODALS_DEFAULT_PROPS: {
  [key in AppModals]: OpenContextModal;
} = {
  [UploadAttachmentModal.id]: {
    modal: UploadAttachmentModal.id,
    size: 480,
    styles,
  },
  [RelayHistoryModal.id]: {
    modal: RelayHistoryModal.id,
    size: 800,
    styles,
  },
  [RelayHistoryUploadModal.id]: {
    modal: RelayHistoryUploadModal.id,
    size: 800,
    styles,
  },
} as const;

export const APP_MODALS_DEFAULT_INNER_PROPS: {
  [key in AppModals]: ModalInnerProps<key>;
} = {
  [UploadAttachmentModal.id]: {},
  [RelayHistoryModal.id]: {},
  [RelayHistoryUploadModal.id]: {},
} as const;
