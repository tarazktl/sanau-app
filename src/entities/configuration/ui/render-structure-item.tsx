import {
  OptionsMenuButton,
  showErrorNotification,
  showLoadingNotification,
  showSuccessNotification,
} from "@/shared";
import {
  useMantineTheme,
  Group,
  Tooltip,
  Menu,
  Text,
  ActionIcon,
} from "@mantine/core";
import { IconPlus, IconPencil, IconTrash } from "@tabler/icons-react";
import { IConfigType } from "../types/configuration-type";
import React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteStructure } from "../api/configuration-api";
import { useParams } from "next/navigation";
import { openConfirmModal } from "@mantine/modals";
import { useTreeStore } from "@/entities/meter-structure/lib/use-tree-store";
import { useConfigTreeStore } from "../lib/config-structure-tree";

const RenderStructureItem = ({
  node,
  isEditable,
  activeKey,
  openCreateModal,
  openEditModal,
}: {
  node: IConfigType;
  isEditable: boolean;
  activeKey: string | null;
  openCreateModal?: (parentKey: string, parentName: string) => void;
  openEditModal?: (structureName: string | null, key: string) => void;
}) => {
  const theme = useMantineTheme();
  const queryClient = useQueryClient();
  const { meterType } = useParams();

  const { mutate: deleteStructureMutation } = useMutation({
    mutationKey: ["deleteStructure"],
    mutationFn: deleteStructure,
    onError: (error) => {
      showErrorNotification({
        updateId: "deleteStructure",
        notificationProps: {
          title: "Ошибка",
          message: error.message ?? "Не удалось удалить структуру",
        },
      });
    },
    onSuccess: () => {
      showSuccessNotification({
        updateId: "deleteStructure",
        notificationProps: {
          title: "Успешно",
          message: "Структура удалена",
        },
      });

      useConfigTreeStore.getState().removeNode(node.key);

      queryClient.invalidateQueries({
        queryKey: ["configStructure-edit", meterType],
      });
    },
  });

  const { children, isGroup, activeMeters } = node;

  const handleDelete = async () => {
    showLoadingNotification({
      notificationProps: {
        id: "deleteStructure",
        title: "Удаление",
        message: "Удаляем структуру",
      },
    });

    await deleteStructureMutation(node.key);
  };

  const openConfirmDeleteModal = () => {
    openConfirmModal({
      title: "Удалить структуру?",
      children: "Вы уверены, что хотите удалить структуру?",
      onConfirm: handleDelete,
      labels: {
        confirm: "Удалить",
        cancel: "Отмена",
      },
    });
  };

  return (
    <Group
      wrap="nowrap"
      px="xs"
      gap={5}
      justify="space-between"
      align="center"
      style={{
        width: "100%",
        height: "100%",

        cursor: "pointer",
        borderRadius: "var(--mantine-radius-xs)",
        backgroundColor:
          activeKey === node.key.toString()
            ? theme.colors.blue[1]
            : "transparent",
      }}
    >
      <Group gap={5} justify="space-between" align="center">
        <Tooltip label={node.title} position="top" withArrow>
          <Text maw={200} truncate size="sm">
            {node.title}
          </Text>
        </Tooltip>
      </Group>

      {!isGroup ? (
        <>
          <ActionIcon onClick={openConfirmDeleteModal}>
            <IconTrash size={14} />
          </ActionIcon>
        </>
      ) : (
        <Group>
          <Group
            justify="center"
            miw={78}
            maw={78}
            p="xs"
            py={4}
            style={{
              backgroundColor: "var(--mantine-color-pastelBlack-0)",
              borderRadius: "var(--mantine-radius-sm)",
            }}
          >
            <Group wrap="nowrap" gap={3} justify="center" align="center">
              <Text size="xs">{activeMeters}</Text>
            </Group>
          </Group>

          {isEditable && (
            <OptionsMenuButton
              menuItems={
                <>
                  <Menu.Item
                    onClick={() =>
                      openCreateModal && openCreateModal(node.key, node.title)
                    }
                    leftSection={<IconPlus size={14} />}
                  >
                    Добавить подгруппу
                  </Menu.Item>
                  <Menu.Item
                    onClick={() =>
                      openEditModal && openEditModal(node.title, node.key)
                    }
                    leftSection={<IconPencil size={14} />}
                  >
                    Редактировать
                  </Menu.Item>
                  <Menu.Item
                    leftSection={<IconTrash size={14} />}
                    onClick={openConfirmDeleteModal}
                  >
                    Удалить
                  </Menu.Item>
                </>
              }
            />
          )}
        </Group>
      )}
    </Group>
  );
};

export const StructureItem = React.memo(RenderStructureItem);
