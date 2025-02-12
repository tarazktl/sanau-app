import { getBaseApi } from "@/shared";
import { IReleLogsHistory } from "../types/rele-logs-history-types";

export const getReleLogsHistory = async (): Promise<IReleLogsHistory[]> => {
  const baseApi = await getBaseApi();
  return baseApi(`lorawan-electric/rele/history`, {
    method: "GET",
  });
};
