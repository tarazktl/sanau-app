import { useQuery } from "@tanstack/react-query";

import { TMeterType } from "@/shared";
import {
  getRootStructureMeters
} from "../api/structure-api";
import { TMeterStatus } from "../types/structureType";

export const  useRootStructureMeters = (
  type: TMeterType,
  status: TMeterStatus,
  search: string,
  withMeters: boolean
) => {

  const query = useQuery({
    queryKey: ["rootStructureMeters", type, status, withMeters  ],
    queryFn: () => getRootStructureMeters({ type, status, withMeters }),
   // enabled: !!search,
  });

  return query;
};


