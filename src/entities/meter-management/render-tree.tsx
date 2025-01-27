// Parent.tsx
import React from "react";
import { ConfigStructureTreeEdit } from "./ui/folder-structure-edit";
import { useOpenConfigModals } from "./lib/use-open-config-modals";
import { TReactFC } from "@/shared";

interface IConfigStructureTreeProps {
  isEditable?: boolean;
}

export const RenderTreeEdit: TReactFC<IConfigStructureTreeProps> = ({
  isEditable = false,
}) => {
  const { openCreateModal, openEditModal } = useOpenConfigModals();

  return (
    <ConfigStructureTreeEdit
      isEditable={isEditable}
      openCreateModal={openCreateModal}
      openEditModal={openEditModal}
    />
  );
};
