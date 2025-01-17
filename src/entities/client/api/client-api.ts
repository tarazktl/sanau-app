import { baseApi } from "@/shared";
import { IPaginatedClient } from "../types/client-types";

export const getClients = async ({
  page = 0,
  sortBy = "",
  size = 10,
  ...filters
}: {
  page?: number;
  sortBy?: string;
  size?: number;
  statuses?: string[];
  from: string | null;
  query?: string;
  types?: string[];
  to: string | null;
}): Promise<IPaginatedClient> => {
  return baseApi("user-management/search", {
    method: "POST",
    params: {
      page,
      sortBy,
      size,
    },
    body: {
      ...filters,
    },
  });
};

export const deleteСlientById = async (id: string): Promise<void> => {
  return baseApi("user-management/deactivate/user", {
    method: "PUT",
    body: {
      id: id,
    },
  });
};
