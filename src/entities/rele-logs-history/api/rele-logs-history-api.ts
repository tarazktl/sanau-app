import { baseApi } from "@/shared";
import { IReleLogsHistory } from "../types/rele-logs-history-types";

export const getReleLogsHistory = async (): Promise<IReleLogsHistory[]> => {
  return baseApi(`lorawan-electric/rele/history`, {
    method: "GET",
  });
};
