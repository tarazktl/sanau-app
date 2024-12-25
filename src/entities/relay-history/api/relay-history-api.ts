import { baseApi } from "@/shared";
import {
  IRelayHistory,
  IRelayHistoryById,
  IRelayDeviceTypes,
} from "../types/relay-history-types";

export const getRelayHistory = async (): Promise<IRelayHistory[]> => {
  return baseApi(`relay/history`, {
    method: "GET",
  });
};

export const getRelayHistoryById = async (
  id: string
): Promise<IRelayHistoryById[]> => {
  return baseApi(`relay/history/${id}`, {
    method: "GET",
  });
};

export const getRelayDeviceTypes = async (): Promise<IRelayDeviceTypes[]> => {
  return baseApi(`relay/device-type`, {
    method: "GET",
  });
};
