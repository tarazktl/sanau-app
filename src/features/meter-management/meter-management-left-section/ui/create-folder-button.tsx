import { ICON_SIZE, TReactFC } from "@/shared";
import {
  IconArrowsLeftRight,
  IconDeviceFloppy,
  IconFolder,
  IconMessageCircle,
  IconPhoto,
  IconPlus,
  IconRecharging,
  IconSearch,
  IconSettings,
  IconTrash,
} from "@tabler/icons-react";
import { ActionIcon, Button, Menu, rem, Text } from "@mantine/core";
import { openAppModal } from "@/features/modal/open-app-modal";
import { forwardRef } from "react";
import { useQueryState } from "nuqs";
import { useParams } from "next/navigation";

interface CreateFolderButtonProps {
  variant: "default" | "icon";
  id?: string;
}

export const CreateFolderButton: TReactFC<CreateFolderButtonProps> = ({
  variant = "default",
  id,
}) => {
  const { meterType } = useParams();
  const isDefault = variant === "default";
  const openCreateTechnicalEquipmentModal = (
    type: "folder" | "concentrator"
  ) => {
    openAppModal("modal-id-create-folder", {
      title: type === "folder" ? "Создание папки" : "Создание концентратора",
      innerProps: {
        formProps: {
          type,
          parentId: id ?? null,
        },
      },
    });
  };

  const [deviceType] = useQueryState("deviceType", {
    defaultValue: "",
  });

  return (
    <>
      <Menu shadow="md" width={200}>
        <Menu.Target>
          {variant === "default" ? (
            <Button
            
              disabled={!deviceType}
              leftSection={<IconPlus size={ICON_SIZE} />}
              fullWidth
            >
              Добавить
            </Button>
          ) : (
            <ActionIcon
              onClick={(e) => e.stopPropagation()}
              variant="subtle"
              color="gray"
              size="sm"
            >
              <IconPlus size={18} />
            </ActionIcon>
          )}
        </Menu.Target>

        <Menu.Dropdown
          style={{
            zIndex: 1000,
          }}
        >
          <Menu.Label>Добавить</Menu.Label>
          <Menu.Item
            leftSection={<IconFolder size={18} />}
            component="button"
            onClick={(e) => {
              e.stopPropagation();
              openCreateTechnicalEquipmentModal("folder");
            }}
          >
            Папку
          </Menu.Item>
          {meterType === "electric" && (
            <Menu.Item
              disabled={
                deviceType !== "uspd" &&
                deviceType !== "dlms-uspd" &&
                deviceType !== "network"
              }
              leftSection={<IconRecharging size={18} />}
              component="button"
              onClick={(e) => {
                e.stopPropagation();
                openCreateTechnicalEquipmentModal("concentrator");
              }}
            >
              Концентратора
            </Menu.Item>
          )}
        </Menu.Dropdown>
      </Menu>
    </>
  );
};
