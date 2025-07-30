import { getBaseApi, TMeterType } from "@/shared";
import { IStructure, TMeterStatus } from "../types/structureType";

export const getRootStructureMeters = async ({
  type,
  status,
  withMeters = true
}: {
  type: TMeterType;
  status: TMeterStatus;
  query?: string;
  withMeters?: boolean;
}): Promise<IStructure[]> => {
  const params = {
    type,
    status,
    withMeters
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
  withMeters = true
}: {
  meterStructureId: string;
  status: TMeterStatus;
  withMeters?: boolean;
}): Promise<IStructure[]> => {
  const params = {
    uuid: meterStructureId,
    status,
    withMeters
  };
  const baseApi = await getBaseApi();
  return baseApi("admin-system/group/meter/search-group-children", {
    method: "GET",
    params: {
      ...params,
    },
  });
};

export const getStructureMetersBySearch = async ({
  search,
  status,
  type,
  field,
  groupIds,
  withMeters = true
}: {
  search: string;
  status: TMeterStatus;
  type: TMeterType;
  field: 'personalAccountNumber' | 'title' | 'fio';
  groupIds: string[];
  withMeters?: boolean;
}): Promise<IStructure[]> => {
  const params = {
 
    status,
    type,
    field,
    groupIds,
    withMeters
  };
  const baseApi = await getBaseApi();
  return baseApi("admin-system/group/meter/filter-group-meters", {
    method: "GET",
    params: {
      
      ...params,
      query: search,
      groupIds: null
    },
  });
};
