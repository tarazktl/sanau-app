import { getBaseApi, TElectricDeviceType } from "@/shared";
import { Rele } from "../types/rele-types";

export const getReleInfoById = async (
  id: string,
  type: TElectricDeviceType
): Promise<Rele> => {
  const baseApi = await getBaseApi();
  return baseApi(`relay`, {
    method: "GET",
    params: {
      id,
      deviceType: type,
    },
  });
};

export const confirmReleUpdateAction = async (
  id: string,
  type: TElectricDeviceType,
  password: string
): Promise<void> => {
  const baseApi = await getBaseApi();
  return baseApi(`relay/${id}`, {
    method: "PUT",
    body: { password },
    params: {
      deviceType: type,
    },
  });
};
