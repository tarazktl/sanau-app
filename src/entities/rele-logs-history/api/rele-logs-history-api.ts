import { getBaseApi } from "@/shared";
import { IRelayLogsHistory } from "../types/rele-logs-history-types";

export const getRelayLogsHistory = async (): Promise<IRelayLogsHistory[]> => {
  const baseApi = await getBaseApi();
  return baseApi(`lorawan-electric/rele/history`, {
    method: "GET",
  });
};
