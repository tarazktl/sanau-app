import { UploadAttachmentModal } from "@/widgets/modals/create-shop/upload-attachment-modal";

import { OpenContextModal } from "@/shared/types";

import { styles } from "./modal-styles";

export const globalModalList = {
  [UploadAttachmentModal.id]: UploadAttachmentModal.Component,
} as const;

export type AppModals = keyof typeof globalModalList;

type ModalDict = {
  [UploadAttachmentModal.id]: React.ComponentProps<
    typeof UploadAttachmentModal.Component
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
} as const;

export const APP_MODALS_DEFAULT_INNER_PROPS: {
  [key in AppModals]: ModalInnerProps<key>;
} = {
  [UploadAttachmentModal.id]: {},
} as const;
