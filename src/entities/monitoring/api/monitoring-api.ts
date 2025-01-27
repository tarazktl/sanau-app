import { baseApi } from "@/shared";
import { MonitoringPostBody } from "../types/monitoring-token-type";
import { MonitoringList } from "../types/monitoring-type";

export const postMonitoringToken = async (
  body: MonitoringPostBody
): Promise<{
  token: string;
}> => {
  return baseApi("indications-monitoring/generate/token", {
    method: "POST",
    body,
  });
};

export const getMonitoringList = (
  tokenId: string
): Promise<MonitoringList[]> => {
  return baseApi(`indications-monitoring/filter/${tokenId}`, {
    method: "GET",
  });
};
