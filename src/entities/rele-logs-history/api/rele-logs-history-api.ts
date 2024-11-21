import { baseApi, oFetch } from "@/shared";
import { IReleLogsHistory } from "../types/rele-logs-history-types";
import { IRelayHistory } from "@/entities/relay-history/types/relay-history-types";

export const getReleLogsHistory = async (): Promise<IReleLogsHistory[]> => {
  return oFetch(`lorawan-electric/rele/history`, {
    method: "GET",
  });
};
