import { TMeterType } from "@/shared";
import { useQuery } from "@tanstack/react-query";
import {
  getRootStructureMeters,
  getStructureChildren,
} from "../api/structure-api";
import { useTreeStore } from "./use-tree-store";

export const useGetStructure = ({
  meterType,
  meterStructureId,
}: {
  meterType: TMeterType;
  meterStructureId: string;
}) => {
  const { data: meterRootStructure, isLoading } = useQuery({
    queryFn: () =>
      getRootStructureMeters({
        type: meterType as TMeterType,
        status: "ALL",
      }),
    queryKey: ["meter-structure", meterType],
    select(data) {
      return data?.map((item) => ({
        value: item.key,
        label: item.title,
        nodeProps: {
          hasChild: item.hasChild,
          total: item.totalMeters,
        },
        children: [],
      }));
    },
  });

  const { data: meterStructureChildren, isLoading: isLoadingChildren } =
    useQuery({
      queryFn: () =>
        getStructureChildren({
          meterStructureId: meterStructureId,
          status: "ALL",
        }),
      queryKey: ["meter-structure-children", [ meterStructureId]],

      enabled: !!meterStructureId,
      select(data) {
        return data?.map((item) => ({
          value: item.key,
          label: item.title,
          nodeProps: {
            hasChild: item.hasChild,
            total: item.totalMeters,
            parentKey: item.parentKey,
          },
          children: [],
        }));
      },
    });

  const recursiveJoin = (rootData: any[], allChildren: any[]): any[] => {
    return rootData?.map((rootItem) => {
      // Находим детей текущего элемента
      const children = allChildren?.filter(
        (childItem) => childItem.nodeProps.parentKey === rootItem.value
      );

      // Рекурсивно добавляем детей
      const updatedChildren = recursiveJoin(children, allChildren);

      return {
        ...rootItem,
        children: updatedChildren,
      };
    });
  };

  const joinedData = recursiveJoin(
    meterRootStructure || [],
    meterStructureChildren || []
  );

  return {
    data: joinedData,
    isLoading: isLoading || isLoadingChildren,
  };
};
