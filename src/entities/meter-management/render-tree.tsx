// Parent.tsx
import React from "react";
import { FolderStructureTree } from "./ui/folder-structure-edit";
import { useOpenConfigModals } from "./lib/use-open-config-modals";
import { TReactFC } from "@/shared";

interface IConfigStructureTreeProps {
  isEditable?: boolean;
}

export const RenderFolderTreeEdit: TReactFC<IConfigStructureTreeProps> = ({
  isEditable = false,
}) => {
  const { openCreateModal, openEditModal } = useOpenConfigModals();

  return (
    <FolderStructureTree
      isEditable={isEditable}
      openCreateModal={openCreateModal}
      openEditModal={openEditModal}
    />
  );
};
