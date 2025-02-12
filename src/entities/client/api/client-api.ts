import { getBaseApi } from "@/shared";
import {
  Client,
  ICreateClientFl,
  ICreateClientYl,
  IPaginatedClient,
} from "../types/client-types";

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
  const baseApi = await getBaseApi();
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
  const baseApi = await getBaseApi();
  return baseApi("user-management/deactivate/user", {
    method: "PUT",
    body: {
      id: id,
    },
  });
};

export const createClientYl = async (
  clientData: ICreateClientYl
): Promise<{ message: string }> => {
  const baseApi = await getBaseApi();
  return baseApi("user-management/register/ul", {
    method: "POST",
    body: clientData,
  });
};

export const updateClientYl = async (
  clientData: ICreateClientYl
): Promise<{ message: string }> => {
  const baseApi = await getBaseApi();
  return baseApi("/user-management/edit/ul", {
    method: "PUT",
    body: clientData,
  });
};

export const createClientFl = async (
  clientData: ICreateClientFl
): Promise<{ message: string }> => {
  const baseApi = await getBaseApi();
  return baseApi("user-management/register/fl", {
    method: "POST",
    body: clientData,
  });
};

export const updateClientFl = async (
  clientData: ICreateClientFl
): Promise<{ message: string }> => {
  const baseApi = await getBaseApi();
  return baseApi("/user-management/edit/fl", {
    method: "PUT",
    body: clientData,
  });
};

export const getClientById = async (clientId: string): Promise<Client> => {
  const baseApi = await getBaseApi();
  return baseApi(`user-management/ul/personal/area/${clientId}`);
};
