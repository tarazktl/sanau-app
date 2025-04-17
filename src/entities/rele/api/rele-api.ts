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
  {id, type, password, deviceType}: {id: string, type: string, password: string, deviceType: string}
): Promise<void> => {
  const baseApi = await getBaseApi();
  return baseApi(`/relay/${id}`, {
    method: "POST",
    body: { password, type },
    params: {
      deviceType: deviceType,
    },
  });
};
