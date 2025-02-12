"use client";

import { TReactFC } from "@/shared";
import { DeviceSelect } from "./ui/device-list";
import { RenderFolderTreeEdit } from "@/entities/meter-management/render-tree";
import { Button, Space } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { CreateFolderModal } from "@/widgets/modals/create-folder-modal/create-folder-modal";
import { openAppModal } from "@/features/modal/open-app-modal";
import { CreateFolderButton } from "./ui/create-folder-button";
import { ConcentratorInfoDrawer } from "@/entities/meter-management/ui/concentrator-info-drawer";

export const MeterManagementLeftSection: TReactFC = () => {
  return (
    <>
      <DeviceSelect />
      <Space h={10} />
      <ConcentratorInfoDrawer />
      <RenderFolderTreeEdit />
      <CreateFolderButton variant="default" />
    </>
  );
};
