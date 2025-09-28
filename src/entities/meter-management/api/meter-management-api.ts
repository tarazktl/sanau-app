import { getBaseApi } from "@/shared";
import {
  CreateFolderType,
  DeviceType,
  FolderStructure,
  UpdateFolderType,
} from "../types/meter-management-type";

export const getDeviceTypes = async (
  meterType: string
): Promise<DeviceType[]> => {
  const baseApi = await getBaseApi();
  return baseApi("device-types", {
    method: "GET",
    params: {
      meterType,
    },
  });
};

export const getFolderStructure = async ({
  searchText,
  parentId,
  deviceTypeCode,
}: {
  searchText?: string;
  parentId?: string | null;
  deviceTypeCode: string;
}): Promise<FolderStructure[]> => {
  const baseApi = await getBaseApi();
  return baseApi("device-type/folder", {
    method: "GET",
    params: {
      searchText,
      parentId,
      deviceTypeCode,
    },
  });
};

export const createFolder = async (
  body: CreateFolderType
): Promise<FolderStructure> => {
  const baseApi = await getBaseApi();
  return baseApi("device-type/folder", {
    method: "POST",
    body,
  });
};

export const updateFolder = async (body: UpdateFolderType) => {
  const { id, ...rest } = body;
  const baseApi = await getBaseApi();
  return baseApi(`device-type/folder/${id}`, {
    method: "PUT",
    body: rest,
  });
};

export const deleteMeter = async ({
  id,
  deviceTypeCode,
}: {
  id: string;
  deviceTypeCode: string;
}) => {
  const baseApi = await getBaseApi();
  return baseApi(`meter/${deviceTypeCode}/${id}`, {
    method: "DELETE",
  });
};

export const deleteFolder = async ({
  id,
  deviceTypeCode,
}: {
  id: string;
  deviceTypeCode: string;
}) => {
  const baseApi = await getBaseApi();
  return baseApi(`device-type/${deviceTypeCode}/${id}`, {
    method: "DELETE",
  });
};
