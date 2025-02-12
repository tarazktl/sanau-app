import { getBaseApi } from "@/shared";
import {
  IRelayHistory,
  IRelayHistoryById,
  IRelayDeviceTypes,
} from "../types/relay-history-types";

export const getRelayHistory = async (): Promise<IRelayHistory[]> => {
  const baseApi = await getBaseApi();
  return baseApi(`relay/history`, {
    method: "GET",
  });
};

export const getRelayHistoryById = async (
  id: string
): Promise<IRelayHistoryById[]> => {
  const baseApi = await getBaseApi();
  return baseApi(`relay/history/${id}`, {
    method: "GET",
  });
};

export const getRelayDeviceTypes = async (): Promise<IRelayDeviceTypes[]> => {
  const baseApi = await getBaseApi();
  return baseApi(`relay/device-type`, {
    method: "GET",
  });
};
export const getDownloadTemplate = async (
  deviceType: string
): Promise<Blob> => {
  const baseApi = await getBaseApi();
  return baseApi(`relay/excel?deviceType=${deviceType}`, {
    method: "GET",
  });
};

export const getDownloadHistoryById = async (id: string): Promise<Blob> => {
  const baseApi = await getBaseApi();
  return baseApi(`relay/history/excel?id=${id}`, {
    method: "GET",
  });
};

export const uploadExcell = async (
  file: File,
  deviceType: string,
  relayAction: "relayOff" | "relayOn"
): Promise<any> => {
  const body = new FormData();
  body.append("file", file);

  const params = {
    deviceType,
    relayAction,
  };

  const baseApi = await getBaseApi();
  return baseApi(`relay/excel`, {
    method: "POST",
    body,
    params,
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};
