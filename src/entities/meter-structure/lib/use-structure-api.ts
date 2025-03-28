import { useQuery } from "@tanstack/react-query";

import { TMeterType } from "@/shared";
import {
  getRootStructureMeters
} from "../api/structure-api";
import { TMeterStatus } from "../types/structureType";

export const useRootStructureMeters = (
  type: TMeterType,
  status: TMeterStatus,
  search: string
) => {

  const query = useQuery({
    queryKey: ["rootStructureMeters", type, status],
    queryFn: () => getRootStructureMeters({ type, status }),
   // enabled: !!search,
  });

  return query;
};


