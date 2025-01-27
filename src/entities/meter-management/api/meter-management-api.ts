import { baseApi } from "@/shared";
import { DeviceType } from "../types/meter-management-type";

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

export const getFolderStructure = async (
  type: string
): Promise<
  {
    searchText: string;
    id: string;
    parentId: string | null;
    deviceTypeCode: string;
  }[]
> => {
  return baseApi("device-type/folder", {
    method: "GET",
    params: {
      type,
    },
  });
};
