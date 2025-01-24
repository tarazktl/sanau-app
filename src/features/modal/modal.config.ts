import { UploadAttachmentModal } from "@/widgets/modals/create-shop/upload-attachment-modal";

import { OpenContextModal } from "@/shared/types";

import { styles } from "./modal-styles";
import { RelayHistoryModal } from "@/widgets/modals/relay-history-modal/relay-history-modal";
import { RelayHistoryUploadModal } from "@/widgets/modals/relay-history-modal/UploadReleTemlate";
import { ConfigSettingsModal } from "@/widgets/modals/settings-config-modal/settings-config-modal";
import { EditConfigStructureModal } from "@/widgets/modals/edit-config-structure-modal/edit-config-structure-modal";

export const globalModalList = {
  [UploadAttachmentModal.id]: UploadAttachmentModal.Component,
  [RelayHistoryModal.id]: RelayHistoryModal.Component,
  [RelayHistoryUploadModal.id]: RelayHistoryUploadModal.Component,
  [ConfigSettingsModal.id]: ConfigSettingsModal.Component,
  [EditConfigStructureModal.id]: EditConfigStructureModal.Component,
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
  [ConfigSettingsModal.id]: React.ComponentProps<
    typeof ConfigSettingsModal.Component
  >["innerProps"];
  [EditConfigStructureModal.id]: React.ComponentProps<
    typeof EditConfigStructureModal.Component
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
  [ConfigSettingsModal.id]: {
    modal: ConfigSettingsModal.id,
    size: 800,
    styles,
  },
  [EditConfigStructureModal.id]: {
    modal: EditConfigStructureModal.id,
    size: 480,
    styles,
  },
} as const;

export const APP_MODALS_DEFAULT_INNER_PROPS: {
  [key in AppModals]: ModalInnerProps<key>;
} = {
  [UploadAttachmentModal.id]: {},
  [RelayHistoryModal.id]: {},
  [RelayHistoryUploadModal.id]: {},
  [ConfigSettingsModal.id]: {},
  [EditConfigStructureModal.id]: {},
} as const;
