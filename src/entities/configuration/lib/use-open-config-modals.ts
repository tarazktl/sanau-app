// useOpenConfigModals.ts
import { useCallback } from "react";
import { openAppModal } from "@/features/modal/open-app-modal";

export const useOpenConfigModals = () => {
  const openCreateModal = useCallback(
    (parentId: string | null, parentName: string | null, icon: string | null) => {
      openAppModal("modal-id-edit-config-structure", {
        title: "Добавить группу",
        innerProps: {
          formProps: {
            key: null,
            structureName: null,
            parentId,
            parentName,
            icon: null,
          },
        },
      });
    },
    []
  );

  const openEditModal = useCallback(
    (structureName: string | null, key: string, icon: string | null) => {
      openAppModal("modal-id-edit-config-structure", {
        title: "Редактировать группу",
        innerProps: {
          formProps: {
            key,
            structureName,
            parentId: null,
            icon
          },
        },
      });
    },
    []
  );

  return { openCreateModal, openEditModal };
};
