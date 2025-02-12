import { getBaseApi } from "@/shared";
import { IPaginatedUserLogs } from "../types/users-logs-history-types";

export const getUsersHistory = async ({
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
  fullName?: string;
  action?: string;
  role?: string;
}): Promise<IPaginatedUserLogs> => {
  const baseApi = await getBaseApi();
  return baseApi("logs/users", {
    method: "GET",
    params: {
      page,
      pageSize,
      sortBy,
      ...filters,
    },
  });
};
