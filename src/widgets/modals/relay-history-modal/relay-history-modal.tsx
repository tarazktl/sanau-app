import { ContextModalProps } from "@mantine/modals";

import { MODAL_ID_RELAY_HISTORY } from "@/shared/global-id/modal-id.constants";

export interface RelayHistoryProps {
  onClose?: () => void;
  storeId?: string;
  relayId?: string;
}

export type RelayHistoryModalProps = {
  formProps?: RelayHistoryProps;
};

function RelayHistoryModalComponent({
  context,
  id: modalId,
  innerProps,
}: ContextModalProps<RelayHistoryModalProps>) {
  const closeModal = () => context.closeModal(modalId);

  const onClose = () => {
    closeModal();
  };

  const { relayId } = innerProps.formProps ?? {};

  console.log(relayId);

  // const { data } = useQuery({
  //   queryKey: ["relay-history", relayId],
  //   queryFn: () => getRelayHistory(relayId),
  // });

  return <>Table</>;
}

export const RelayHistoryModal = {
  id: MODAL_ID_RELAY_HISTORY,
  Component: RelayHistoryModalComponent,
} as const;
