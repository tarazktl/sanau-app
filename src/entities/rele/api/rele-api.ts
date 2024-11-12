import { oFetch, TElectricDeviceType } from "@/shared";
import { Rele } from "../types/rele-types";

export const getReleInfoById = async (
  id: string,
  type: TElectricDeviceType
): Promise<Rele> => {
  return oFetch(
    `relay`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    },
    {
      id,
      deviceType: type,
    }
  );
};

export const confirmReleUpdateAction = async (
  id: string,
  type: TElectricDeviceType,
  password: string
): Promise<void> => {
  return oFetch(
    `relay/${id}`,
    {
      method: "PUT",
      body: JSON.stringify({ password }),
    },
    {
      deviceType: type,
    }
  );
};
