import { baseApi } from "@/shared";
import {
  CreateFolderType,
  DeviceType,
  FolderStructure,
  UpdateFolderType,
} from "../types/meter-management-type";

export const getDeviceTypes = async (
  meterType: string
): Promise<DeviceType[]> => {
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
  return baseApi("device-type/folder", {
    method: "POST",
    body,
  });
};

export const updateFolder = async (body: UpdateFolderType) => {
  const { id, ...rest } = body;
  return baseApi(`device-type/folder/${id}`, {
    method: "PUT",
    body: rest,
  });
};

export const deleteFolder = async ({
  id,
  deviceTypeCode,
}: {
  id: string;
  deviceTypeCode: string;
}) => {
  return baseApi(`device-type/${deviceTypeCode}/${id}`, {
    method: "DELETE",
  });
};
