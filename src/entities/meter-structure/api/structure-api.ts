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

export const getStructureMetersBySearch = async ({
  search,
  status,
  type,
  field,
  groupIds
}: {
  search: string;
  status: TMeterStatus;
  type: TMeterType;
  field: 'personalAccountNumber' | 'title' | 'fio';
  groupIds: string[];
}): Promise<IStructure[]> => {
  const params = {
 
    status,
    type,
    field,
    groupIds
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
