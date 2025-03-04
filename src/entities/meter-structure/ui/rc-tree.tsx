"use client";

import React, { useEffect } from "react";
import Tree from "rc-tree";
import { IStructure, TMeterStatus } from "../types/structureType";
import {
  Group,
  Tooltip,
  useMantineTheme,
  Text,
  Loader,
  Center,
} from "@mantine/core";
import { useTreeStore } from "../lib/use-tree-rc-store";
import { useRootStructureMeters } from "../lib/use-structure-api";
import { DataNode, EventDataNode, Key } from "rc-tree/lib/interface";
import { useParams, useSearchParams } from "next/navigation";
import {
  IconBoltFilled,
  IconCaretDownFilled,
  IconCaretRight,
  IconCaretRightFilled,
  IconPointFilled,
} from "@tabler/icons-react";
import { TMeterType, useCreateQueryParam } from "@/shared";
import { useQuery } from "@tanstack/react-query";
import { getStructureChildren } from "../api/structure-api";
import { useQueryState } from "nuqs";
import "../lib/mainStyle.scss";

const useChildrenQuery = (
  meterStructureId: string,
  meterStatus: TMeterStatus
) => {
  const { addChildren } = useTreeStore();
  const { refetch, isSuccess, data, isLoading } = useQuery({
    queryKey: ["children-structure", meterStructureId, meterStatus],
    staleTime: 8 * 60 * 60 * 1000,
    enabled: !!meterStructureId,
    queryFn: () =>
      getStructureChildren({
        meterStructureId,
        status: meterStatus,
      }),
  });

  useEffect(() => {
    if (isSuccess && data) {
      addChildren(meterStructureId, data);
    }
  }, [isSuccess, data, addChildren, meterStructureId]);

  return { refetch, isSuccess, isLoading };
};

const CustomTreeNode = ({ node }: { node: IStructure }): React.ReactNode => {
  const { hasChild, totalMeters } = node;

  return (
    <Group wrap="nowrap" py={4} px="xs" gap={5} justify="space-between">
      <Group gap={5} justify="space-between" align="center">
        <Tooltip label={node.title} position="top" withArrow>
          <Text maw={200} truncate>
            {node.title}
          </Text>
        </Tooltip>
      </Group>

      {hasChild && (
        <Group
          justify="center"
          miw={58}
          maw={58}
          p="xs"
          py={4}
          style={{
            backgroundColor: "var(--mantine-color-pastelBlack-0)",
            borderRadius: "var(--mantine-radius-sm)",
          }}
        >
          <Group wrap="nowrap" gap={3} justify="center" align="center">
            <Text size="xs">{totalMeters}</Text>
          </Group>
        </Group>
      )}
    </Group>
  );
};


export const RCStructureTree = ({
  isEditable,
  checkable = false,
  defaultCheckedKeys,
}: {
  isEditable: boolean;
  checkable?: boolean;
  defaultCheckedKeys?: string[];
}) => {
  const {
    expandedKeys,
    setExpandedKeys,
    checkedKeys,
    setCheckedKeys,
    treeData,
    setTreeData,
  } = useTreeStore();
  const { meterType } = useParams();
  const { setQueryParam } = useCreateQueryParam();
  const searchParams = useSearchParams();
  const meterStatus = searchParams.get("meterStatus") ?? "ALL";
  const [activeKey, setActiveKey] = React.useState<string | null>(null);

  const { data: rootData, isLoading: rootLoading } = useRootStructureMeters(
    meterType as TMeterType,
    meterStatus as TMeterStatus
  );

  const { isLoading } = useChildrenQuery(
    activeKey as string,
    meterStatus as TMeterStatus
  );

  useEffect(() => {
    if (rootData) {
      setTreeData(rootData);
    }
  }, [rootData, setTreeData]);

  const handleExpand = (
    keys: Key[],
    info: {
      node: EventDataNode<any>;
      expanded: boolean;
      nativeEvent: MouseEvent;
    }
  ) => {
    setExpandedKeys(keys);
  };

  const handleDrop = (info: any) => {
    if (!isEditable) return;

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

    setTreeData(data);
  };
  const switcherIcon = (obj: any) => {
    const isGroup = obj.data.icon === "map";
    const hasChildren = obj.data.hasChild;

    if (obj.loading) {
      return <Loader size="xs" />;
    }
    if (obj.expanded) {
      return <IconCaretDownFilled size={18} />;
    }

    if (!isGroup) {
      return <IconBoltFilled size={14} />;
    }

    if (isGroup && hasChildren) {
      return <IconCaretRightFilled size={18} />;
    }

    return <IconCaretRight size={18} />;
  };

  const convertToTreeNodes = (data: IStructure[]): DataNode[] => {
    return data.map((item) => ({
      ...item,
      title: <CustomTreeNode node={item} />,
      children: item.children ? convertToTreeNodes(item.children) : undefined,
    }));
  };

  useEffect(() => {
    return () => {
      setCheckedKeys([]); // Сбрасываем состояние при размонтировании
    };
  }, [setCheckedKeys]);

  if (rootLoading) {
    return (
      <Center h={"calc(100vh - 400px)"}>
        <Loader size="md" />
      </Center>
    );
  }

  const fieldNames = {
    children: "children",
    title: "title",
    key: "key",
  };

  return (
    <>
      <Tree
        fieldNames={fieldNames}
        aria-label="Structure Tree"
        expandedKeys={expandedKeys}
        onExpand={handleExpand}
        treeData={convertToTreeNodes(treeData)}
        selectable={true}
        draggable={isEditable} // Перетаскивание включено только при isEditable
        onDrop={handleDrop}
        expandAction="click"
        virtual={true}
        itemHeight={35}
        switcherIcon={switcherIcon}
        onSelect={(selectedKeys, info) => {
          setQueryParam("selectedMeter", info.node.key.toString(), [
            "selectedMeters",
          ]);
          setActiveKey(info.node.key.toString());
        }}
        checkable={checkable}
        checkedKeys={checkedKeys}
        defaultCheckedKeys={defaultCheckedKeys}
        onCheck={(checked, info) => {
          if (Array.isArray(checked)) {
            setCheckedKeys(checked);
          } else {
            setCheckedKeys(checked.checked);
          }
        }}
      />
    </>
  );
};
