import { ContextModalProps } from "@mantine/modals";

import {
  MODAL_ID_ADD_ATTACHMENT,
  MODAL_ID_BILLING,
  MODAL_ID_CONFIG_SETTINGS,
} from "@/shared/global-id/modal-id.constants";


export interface BillingProps {
  onClose?: () => void;
}

export type BillingModalProps = {
  formProps?: BillingProps;
};
function BillingModalComponent({
  context,
  id: modalId,
}: ContextModalProps<BillingModalProps>) {
  const closeModal = () => context.closeModal(modalId);

  const onClose = () => {
    closeModal();
  };

  return <> </>;
}

export const BillingModal = {
  id: MODAL_ID_BILLING,
  Component: BillingModalComponent,
} as const;
