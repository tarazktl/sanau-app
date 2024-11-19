import { oFetch, TMeterType } from "@/shared";
import { IStructure, TMeterStatus } from "../types/structureType";

export const getRootStructureMeters = async ({
  type,
  status,
}: {
  type: TMeterType;
  status: TMeterStatus;
  query?: string;
}): Promise<IStructure[]> => {
  const params = {
    type,
    status,
  };

  return oFetch(
    "admin-system/group/meter/search-group",
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    },
    {
      ...params,
    }
  );
};

export const getStructureChildren = async ({
  meterStructureId,
  status,
}: {
  meterStructureId: string;
  status: TMeterStatus;
}): Promise<IStructure[]> => {
  const params = {
    uuid: meterStructureId,
    status,
  };

  return oFetch(
    "admin-system/group/meter/search-group-children",
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    },
    {
      ...params,
    }
  );
};

