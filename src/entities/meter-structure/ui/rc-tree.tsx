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
import { IconCaretRightFilled, IconPointFilled } from "@tabler/icons-react";
import { TMeterType, useCreateQueryParam } from "@/shared";
import { useQuery } from "@tanstack/react-query";
import { getStructureChildren } from "../api/structure-api";
import { useQueryState } from "nuqs";

const useChildrenQuery = (
  meterStructureId: string,
  meterStatus: TMeterStatus
) => {
  const { addChildren } = useTreeStore();
  const { refetch, isSuccess, data, isLoading } = useQuery({
    queryKey: ["children-structure", meterStructureId, meterStatus],
    staleTime: 8 * 60 * 60 * 1000,
    enabled: !!meterStructureId, // Запрос активируется, если есть meterStructureId
    queryFn: () =>
      getStructureChildren({
        meterStructureId,
        status: meterStatus,
      }),
  });

  useEffect(() => {
    if (isSuccess && data) {
      addChildren(meterStructureId, data); // Добавляем детей к выбранному узлу
    }
  }, [isSuccess, data, addChildren, meterStructureId]);

  return { refetch, isSuccess, isLoading };
};

const CustomTreeNode = ({
  node,
  isLoading,
  activeKey,
}: {
  node: IStructure;
  isLoading: boolean;
  activeKey: string | null;
}) => {
  const theme = useMantineTheme();

  const { hasChild, totalMeters } = node;

  return (
    <Group
      wrap="nowrap"
      py={4}
      px="xs"
      gap={5}
      justify="space-between"
      style={{
        cursor: "pointer",
        borderRadius: "var(--mantine-radius-xs)",
        backgroundColor:
          activeKey === node.key.toString()
            ? theme.colors.blue[1]
            : "transparent",
      }}
    >
      <Group gap={5} justify="space-between" align="center">
        {hasChild ? (
          <IconCaretRightFilled
            size={16}
            style={{
              // transform: expanded ? "rotate(90deg)" : "rotate(0deg)",
              transition: "transform 0.2s",
            }}
          />
        ) : (
          <IconPointFilled size={16} />
        )}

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
          {isLoading && node.key === activeKey ? (
            <Loader size={15} />
          ) : (
            <Group wrap="nowrap" gap={3} justify="center" align="center">
              <Text size="xs">{totalMeters}</Text>
            </Group>
          )}
        </Group>
      )}
    </Group>
  );
};

export const RCStructureTree = () => {
  const { expandedKeys, setExpandedKeys, treeData } = useTreeStore();
  const { meterType } = useParams();

  const { setQueryParam, deleteQueryParam } = useCreateQueryParam();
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

  const setTreeData = useTreeStore((state) => state.setTreeData);

  useEffect(() => {
    if (rootData) {
      setTreeData(rootData); // Устанавливаем данные в store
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
    setQueryParam("selectedMeter", info.node.key.toString(), [
      "selectedMeters",
    ]);
    setActiveKey(info.node.key.toString());

    setExpandedKeys(keys);
  };

  const convertToTreeNodes = (
    data: IStructure[],
    level: number = 0
  ): DataNode[] => {
    const levelOffset = 23 * level; // Увеличиваем отступ для каждого уровня

    return data.map((item) => ({
      key: item.key,
      title: (
        <div style={{ paddingLeft: `${levelOffset}px` }}>
          <CustomTreeNode
            activeKey={activeKey}
            isLoading={isLoading}
            node={item}
          />
        </div>
      ),
      children: item.children
        ? convertToTreeNodes(item.children, level + 1)
        : undefined,
    }));
  };

  if (rootLoading) {
    return (
      <Center h={"calc(100vh - 400px)"}>
        <Loader size="md" />
      </Center>
    );
  }

  return (
    <Tree
      expandedKeys={expandedKeys}
      onExpand={handleExpand}
      treeData={convertToTreeNodes(treeData)}
      selectable={false}
      expandAction="click"
    />
  );
};
