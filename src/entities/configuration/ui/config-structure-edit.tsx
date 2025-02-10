"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Tree from "rc-tree";
import {
  Group,
  Tooltip,
  useMantineTheme,
  Text,
  Loader,
  Center,
  Button,
  ScrollAreaAutosize,
  Menu,
} from "@mantine/core";

import { DataNode, EventDataNode, Key } from "rc-tree/lib/interface";
import { useParams, useSearchParams } from "next/navigation";
import {
  IconCaretDownFilled,
  IconCaretRight,
  IconCaretRightFilled,
  IconGripVertical,
  IconPencil,
  IconPlus,
  IconPointFilled,
  IconTrash,
} from "@tabler/icons-react";
import {
  OptionsMenuButton,
  showErrorNotification,
  showLoadingNotification,
  showSuccessNotification,
  TMeterType,
  TReactFC,
  useCreateQueryParam,
} from "@/shared";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useQueryState } from "nuqs";
import { getStructureList, reorderConfig } from "../api/configuration-api";

import { useConfigTreeStore } from "../lib/config-structure-tree";
import { ConfigType } from "dayjs";
import { IConfigType } from "../types/configuration-type";
import "../lib/style.css";
import "../lib/mainStyle.scss";
import { openAppModal } from "@/features/modal/open-app-modal";
import { StructureItem } from "./render-structure-item";

interface IConfigStructureTreeProps {
  isEditable?: boolean;
  openCreateModal?: (
    parentKey: string | null,
    parentName: string | null
  ) => void;
  openEditModal?: (structureName: string | null, key: string) => void;
}

const useGetStructure = (meterType: TMeterType) => {
  const { setTreeData } = useConfigTreeStore();

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["configStructure-edit", meterType],
    queryFn: () => getStructureList(meterType),
  });

  useEffect(() => {
    if (data) {
      setTreeData(data);
    }
  }, [data]);

  return { isLoading, isFetching };
};

export const ConfigStructureTreeEdit: TReactFC<IConfigStructureTreeProps> = ({
  isEditable = false,
  openCreateModal,
  openEditModal,
}) => {
  const { expandedKeys, setExpandedKeys, setTreeData, treeData } =
    useConfigTreeStore();
  const [activeKey, setActiveKey] = React.useState<string | null>(null);
  const { setQueryParam } = useCreateQueryParam();
  const queryClient = useQueryClient();

  const { mutate: reorderStructure } = useMutation({
    mutationKey: ["reorderStructure"],
    mutationFn: reorderConfig,
    onError: (e) => {
      showErrorNotification({
        updateId: "reorderMeter",
        notificationProps: {
          title: "Ошибка",
          message: e.message ?? "Не удалось изменить структуру",
        },
      });
    },
    onSuccess: () => {
      showSuccessNotification({
        updateId: "reorderMeter",
        notificationProps: {
          title: "Успешно",
          message: "Структура успешно изменена",
        },
      });
      queryClient.invalidateQueries({
        queryKey: ["configStructure-edit", meterType],
      });
    },
  });
  const { meterType } = useParams();

  const { isLoading, isFetching } = useGetStructure(meterType as TMeterType);

  const [parentAndDragKey, setParentAndDragKey] = useState<any>([]);

  const handleExpand = (
    keys: Key[],
    info: {
      node: EventDataNode<any>;
      expanded: boolean;
      nativeEvent: MouseEvent;
    }
  ) => {
    setQueryParam("selectedMeter", info.node.key.toString(), [
      "selectedMeters",
    ]);
    setActiveKey(info.node.key.toString());
    setExpandedKeys(keys);
  };

  const handleDrop = (info: any) => {
    const dropKey = info.node.key;
    const dragKey = info.dragNode.key;
    const dropPos = info.node.pos.split("-");
    const dropPosition =
      info.dropPosition - Number(dropPos[dropPos.length - 1]);

    const loop = (
      data: DataNode[],
      key: string,
      callback: (item: DataNode, index: number, arr: DataNode[]) => void
    ) => {
      if (!data) return;

      for (let i = 0; i < data.length; i++) {
        if (data[i].key === key) {
          return callback(data[i], i, data);
        }

        // Используем optional chaining
        if (data[i].children) {
          loop((data[i].children as DataNode[]) ?? [], key, callback);
        }
      }
    };

    const data = [...treeData];
    let dragObj: any;

    loop(data, dragKey, (item: any, index: number, arr: any[]) => {
      arr.splice(index, 1);
      dragObj = item;
    });

    if (!info.dropToGap) {
      loop(data, dropKey, (item: any) => {
        item.children = item.children || [];
        item.children.unshift(dragObj);
      });
    } else if (info.node.children && info.node.expanded && dropPosition === 1) {
      loop(data, dropKey, (item: any) => {
        item.children = item.children || [];
        item.children.unshift(dragObj);
      });
    } else {
      let array: any[] | undefined;
      let i: number | undefined;

      loop(data, dropKey, (item: any, index: number, arr: any[]) => {
        array = arr;
        i = index;
      });

      if (array && i !== undefined) {
        if (dropPosition === -1) {
          array.splice(i, 0, dragObj);
        } else {
          array.splice(i + 1, 0, dragObj);
        }
      }
    }

    setParentAndDragKey((prev: any) => [
      ...prev,
      {
        parentKey:
          getParentKey(dragKey, data) === undefined
            ? null
            : getParentKey(dragKey, data),
        childKey: dragKey,
      },
    ]);

    setTreeData(data);
  };

  const getParentKey = (key: string, tree: any): any => {
    let parentKey;
    for (let i = 0; i < tree.length; i++) {
      const node = tree[i];
      if (node.children) {
        if (node.children.some((item: any) => item.key === key)) {
          parentKey = node.key;
        } else if (getParentKey(key, node.children)) {
          parentKey = getParentKey(key, node.children);
        }
      }
    }
    return parentKey;
  };

  const onReorderGroup = async () => {
    showLoadingNotification({
      notificationProps: {
        id: "reorderMeter",
      },
    });

    const uniqueElements: any = {};
    // Проходим по исходному массиву и сохраняем последний элемент с каждым childKey
    for (const item of parentAndDragKey) {
      uniqueElements[item.childKey] = item;
    }

    // Преобразуем объект обратно в массив
    const res = Object.values(uniqueElements) as unknown as {
      parentKey: string | null;
      childKey: string;
    }[];
    await reorderStructure(res);
  };

  function allowDrop({
    dropNode,
    dropPosition,
  }: {
    dropNode: any;
    dropPosition: any;
  }) {
    if (!isEditable) {
      return false;
    }

    if (!dropNode.isGroup) {
      return false;
    }

    return true;
  }

  const switcherIcon = (obj: any) => {
    if (!obj.data.isGroup) {
      return <IconPointFilled size={18} />;
    }

    if (
      obj.data.isGroup &&
      obj.data.children &&
      obj.data.children.length === 0
    ) {
      return <IconCaretRight size={18} />;
    }
    if (obj.expanded) {
      return <IconCaretDownFilled size={18} />;
    }
    return <IconCaretRightFilled size={18} />;
  };

  const handleAddGroup = useCallback(
    (parentId: string | null, parentName: string | null) => {
      openCreateModal && openCreateModal(parentId, parentName);
    },
    [openCreateModal]
  );

  const handleEditGroup = useCallback(
    (structureName: string | null, key: string) => {
      openEditModal && openEditModal(structureName, key);
    },
    [openEditModal]
  );

  const treeNodes = useMemo(() => {
    const convertToTreeNodes = (data: IConfigType[]): DataNode[] =>
      data.map((item) => ({
        isGroup: item.isGroup,
        key: item.key,
        title: (
          <StructureItem
            activeKey={activeKey}
            isEditable={isEditable}
            node={item}
            openCreateModal={handleAddGroup}
            openEditModal={handleEditGroup}
          />
        ),
        children: item.children ? convertToTreeNodes(item.children) : undefined,
      }));

    return convertToTreeNodes(treeData);
  }, [treeData, isEditable, handleAddGroup, handleEditGroup, activeKey]);

  const [checkedKeys, setCheckedKeys] = useState<any>([]);

  const onCheck = (checkedKeys: any, info: any) => {
    console.log("onCheck", checkedKeys, info);
    setCheckedKeys(checkedKeys);
  };

  if (isLoading) {
    return (
      <Center h={"calc(100vh - 220px)"}>
        <Loader size="md" />
      </Center>
    );
  }

  return (
    <div className="draggable-demo">
      <ScrollAreaAutosize
        h={"calc(100vh - 220px)"}
        scrollbarSize={10}
        scrollHideDelay={0}
        offsetScrollbars
      >
        <Tree
          aria-label="Structure Tree"
          draggable={{
            icon: isEditable ? <IconGripVertical size={18} /> : undefined,
          }}
          allowDrop={allowDrop}
          expandedKeys={expandedKeys}
          onExpand={handleExpand}
          treeData={treeNodes}
          onDrop={handleDrop}
          expandAction="click"
          virtual={true}
          itemHeight={35}
          switcherIcon={switcherIcon}
          checkable={false}
          // onCheck={onCheck}
          // checkedKeys={checkedKeys}
        />
      </ScrollAreaAutosize>
      {isEditable && (
        <Group justify="flex-end" mt="md">
          <Button
            leftSection={<IconPlus size={18} />}
            onClick={() => handleAddGroup(null, null)}
          >
            Добавить группу
          </Button>
          <Button
            onClick={onReorderGroup}
            disabled={parentAndDragKey.length === 0}
            leftSection={<IconGripVertical size={18} />}
          >
            Сохранить
          </Button>
        </Group>
      )}
    </div>
  );
};
