import { ContextModalProps } from "@mantine/modals";

import { _MODAL_ID_CREATE_SHOP } from "@/shared/global-id/modal-id.constants";
import { useRouter } from "next/navigation";

export interface CreateStoreProps {
  onClose?: () => void;
  storeId?: string;
}

export type CreateStoreModalProps = {
  formProps?: CreateStoreProps;
};
function CreateShopModalComponent({
  context,
  id: modalId,
}: ContextModalProps<CreateStoreModalProps>) {
  const closeModal = () => context.closeModal(modalId);

  return <> </>;
}

export const CreateShopModal = {
  id: _MODAL_ID_CREATE_SHOP,
  Component: CreateShopModalComponent,
} as const;
