"use client";

import { TMeterType, TReactFC, useCreateQueryParam } from "@/shared";
import { useQuery } from "@tanstack/react-query";
import {
  getRootStructureMeters,
  getStructureChildren,
} from "../api/structure-api";
import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import {
  Tree,
  Group,
  Center,
  Loader,
  TreeNodeData,
  useTree,
  Box,
} from "@mantine/core";
import {
  IconCaretRightFilled,
  IconChevronDown,
  IconChevronRight,
  IconPointFilled,
} from "@tabler/icons-react";
import { IStructure, TMeterStatus } from "../types/structureType";
import { useGetStructure } from "../lib/use-get-structure";
import { useTreeStore } from "../lib/use-tree-store";
import { useEffect, useRef } from "react";
import classes from "../lib/tree.module.css";
import { useIntersection } from "@mantine/hooks";
import { StructureTreeItem } from "./structure-tree-item";

const useRootQuery = (meterType: TMeterType, meterStatus: TMeterStatus) => {
  const { data, isSuccess } = useQuery({
    queryKey: ["root-structure", meterType, meterStatus],
    // Данные будут считаться "свежими" 8 часов
    staleTime: 8 * 60 * 60 * 1000,

    queryFn: () =>
      getRootStructureMeters({
        type: meterType,
        status: meterStatus,
      }),
  });

  const setTreeData = useTreeStore((state) => state.setTreeData);

  useEffect(() => {
    if (isSuccess && data) {
      setTreeData(data); // Сохранение корневых данных в Zustand
    }
  }, [isSuccess, data, setTreeData]);

  return { data, isSuccess };
};

const useChildrenQuery = (
  meterStructureId: string,
  meterStatus: TMeterStatus
) => {
  const { data, isSuccess, refetch, isFetching } = useQuery({
    queryKey: ["children-structure", meterStructureId, meterStatus],
    staleTime: 8 * 60 * 60 * 1000,
    enabled: !!meterStructureId, // Запрос активируется, если есть meterStructureId
    queryFn: () =>
      getStructureChildren({
        meterStructureId,
        status: meterStatus,
      }),
  });

  const addChildren = useTreeStore((state) => state.addChildren);

  const isLoadingChildren = isFetching || isFetching;

  useEffect(() => {
    if (isSuccess && data) {
      addChildren(meterStructureId, data); // Добавляем детей к выбранному узлу
    }
  }, [isSuccess, data, addChildren, meterStructureId]);

  return { data, isLoadingChildren, refetch };
};

export const MeterStructureTree: TReactFC = () => {
  const { meterType } = useParams();
  const { push } = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const selectedMeterId = searchParams.get("selectedMeter");
  const meterStatus = searchParams.get("meterStatus") ?? "ALL";
  const containerRef = useRef<HTMLDivElement>(null);
  const { ref: intersectionRef, entry } = useIntersection({
    root: containerRef.current,
    threshold: 1,
  });
  const { setQueryParam } = useCreateQueryParam();

  const { data: rootData, isSuccess: isRootSuccess } = useRootQuery(
    meterType as TMeterType,
    meterStatus as TMeterStatus
  );

  const { isLoadingChildren } = useChildrenQuery(
    selectedMeterId || "",
    meterStatus as TMeterStatus
  );

  const treeData = useTreeStore((state) => state.treeData);

  const setMeterIdToParams = (id: string) => {
    setQueryParam("selectedMeter", id, ["page"]); // Обновляем URL через хук
  };

  return (
    <Tree
      classNames={classes}
      data={treeData}
      levelOffset={23}
      renderNode={({
        node,
        expanded,
        tree,
        elementProps,
        level,
        hasChildren,
      }) => {
        const { onClick, ...rest } = elementProps;
        return (
          <StructureTreeItem
            entry={entry}
            level={level}
            ref={intersectionRef}
            node={node}
            tree={tree}
            expanded={expanded}
            isLoadingChildren={isLoadingChildren}
            nodeProps={node.nodeProps as IStructure}
            onClick={onClick}
            setMeterIdToParams={setMeterIdToParams}
            {...rest}
          />
        );
      }}
    />
  );
};
