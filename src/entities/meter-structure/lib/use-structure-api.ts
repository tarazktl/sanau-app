import { useQuery } from "@tanstack/react-query";

import { useTreeStore } from "./use-tree-store";
import { useEffect } from "react";
import {
  getRootStructureMeters,
  getStructureChildren,
} from "../api/structure-api";
import { TMeterType } from "@/shared";
import { TMeterStatus } from "../types/structureType";

export const useRootStructureMeters = (
  type: TMeterType,
  status: TMeterStatus
) => {
  const setTreeData = useTreeStore((state) => state.setTreeData);

  const query = useQuery({
    queryKey: ["rootStructureMeters", type, status],
    queryFn: () => getRootStructureMeters({ type, status }),
  });

  // Используем useEffect для обновления состояния при успешном запросе
  useEffect(() => {
    if (query.isSuccess && query.data) {

      console.log(query.data);

      setTreeData(query.data);
    }
  }, [query.isSuccess, query.data, setTreeData]);

  return query;
};

export const useStructureChildren = (
  meterStructureId: string,
  status: TMeterStatus
) => {
  return useQuery({
    queryKey: ["structureChildren", meterStructureId, status],
    queryFn: () => getStructureChildren({ meterStructureId, status }),
    enabled: !!meterStructureId, // Запрос срабатывает только при наличии meterStructureId
  });
};
