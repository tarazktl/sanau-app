// useOpenConfigModals.ts
import { useCallback } from "react";
import { openAppModal } from "@/features/modal/open-app-modal";
import { MODAL_ID_CREATE_FOLDER } from "@/shared/global-id/modal-id.constants";
import {
  CreateFolderType,
  UpdateFolderType,
} from "../types/meter-management-type";

export const useOpenConfigModals = () => {
  const openCreateModal = useCallback(
    (createNode: CreateFolderType, parentName: string | null) => {
      const { parentId, type } = createNode;
      openAppModal(MODAL_ID_CREATE_FOLDER, {
        title: "Добавить группу",
        innerProps: {
          formProps: {
            parentId,
            parentName,
            type,
          },
        },
      });
    },
    []
  );

  const openEditModal = useCallback((updateNode: UpdateFolderType) => {
    const { id, title, type, ip, port } = updateNode;

    openAppModal(MODAL_ID_CREATE_FOLDER, {
      title: "Редактировать группу",
      innerProps: {
        formProps: {
          id,
          type,
          currentNodeTitle: title,
          currentNodeIp: ip,
          currentNodePort: port,
        },
      },
    });
  }, []);

  return { openCreateModal, openEditModal };
};
