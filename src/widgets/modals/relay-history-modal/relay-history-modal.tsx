import { ContextModalProps } from "@mantine/modals";
import { useQuery } from "@tanstack/react-query";

import { getRelayHistoryById } from "@/entities/relay-history/api/relay-history-api";
import { StyledDataTable } from "@/shared";
import { useDefaultColumnsRelayModal } from "@/features/relay/lib/use-default-columns-modal";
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
  const key = "dynamic-relay-columns-modal";

  const { data: relayHistoryModal, isLoading } = useQuery({
    queryKey: ["relay-history-modal", relayId],
    queryFn: () => getRelayHistoryById(relayId as string),
  });

  const columns = useDefaultColumnsRelayModal();

  return (
    <>
      <StyledDataTable
        columns={columns}
        records={relayHistoryModal ?? []}
        borderRadius="xs"
        style={{
          height: "calc(100vh - 290px)",
        }}
        withBorder
        recordsPerPage={10}
        fetching={isLoading}
        highlightOnHover
        storeColumnsKey={key}
      />
    </>
  );
}

export const RelayHistoryModal = {
  id: MODAL_ID_RELAY_HISTORY,
  Component: RelayHistoryModalComponent,
} as const;
