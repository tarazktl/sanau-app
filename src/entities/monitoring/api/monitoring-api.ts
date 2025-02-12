import { getBaseApi } from "@/shared";
import { MonitoringPostBody } from "../types/monitoring-token-type";
import { MonitoringList } from "../types/monitoring-type";

export const postMonitoringToken = async (
  body: MonitoringPostBody
): Promise<{
  token: string;
}> => {
  const baseApi = await getBaseApi();
  return baseApi("indications-monitoring/generate/token", {
    method: "POST",
    body,
  });
};

export const getMonitoringList = async (
  tokenId: string
): Promise<MonitoringList[]> => {
  const baseApi = await getBaseApi();
  return baseApi(`indications-monitoring/filter/${tokenId}`, {
    method: "GET",
  });
};
