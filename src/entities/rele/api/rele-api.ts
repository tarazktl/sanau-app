import { getBaseApi, TElectricDeviceType } from "@/shared";
import { Relay } from "../types/rele-types";

export const getRelayInfoById = async (
  id: string,
  type: TElectricDeviceType
): Promise<Relay> => {
  const baseApi = await getBaseApi();
  return baseApi(`relay`, {
    method: "GET",
    params: {
      id,
      deviceType: type,
    },
  });
};

export const confirmRelayUpdateAction = async (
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
