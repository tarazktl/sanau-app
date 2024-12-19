import { baseApi } from "@/shared";
import { IPaginatedSystemLogs } from "../types/devices-logs-history-types";

export const getSystemHistory = async ({
  page = 0,
  pageSize = 20,
  sortBy = "default",
  ...filters
}: {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  from?: string;
  to?: string;
  serialNumber?: string;
  meterCommonType?: string;
  meterSpecificType?: string;
  serviceName?: string;
  action?: string;
}): Promise<IPaginatedSystemLogs> => {
  return baseApi("/logs/system", {
    method: "GET",
    params: {
      page,
      size: pageSize,
      sortBy,
      ...filters,
    },
  });
};
