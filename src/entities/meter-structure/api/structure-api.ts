import { getBaseApi, TMeterType } from "@/shared";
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
  const baseApi = await getBaseApi();
  return baseApi("admin-system/group/meter/search-group", {
    method: "GET",
    params: {
      ...params,
    },
  });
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
  const baseApi = await getBaseApi();
  return baseApi("admin-system/group/meter/search-group-children", {
    method: "GET",
    params: {
      ...params,
    },
  });
};
