import { baseApi } from "@/shared";
import {
  IClientById,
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

export const createClientYl = async (
  clientData: ICreateClientYl
): Promise<ICreateClientYl> => {
  return baseApi("user-management/register/ul", {
    method: "POST",
    body: JSON.stringify({
      email: clientData.email,
      fathersname: clientData.fathersname,
      firstname: clientData.firstname,
      lastname: clientData.lastname,
      organization: clientData.organization,
      personalAccountNumber: clientData.personalAccountNumber,
      phoneNumber: clientData.phoneNumber,
      position: clientData.position,
    }),
    headers: {
      "Content-Type": "application/json",
    },
  });
};

export const updateClientYl = async (
  clientData: ICreateClientYl
): Promise<ICreateClientYl> => {
  return baseApi("/user-management/edit/ul", {
    method: "PUT",
    body: JSON.stringify({
      id: clientData.id,
      email: clientData.email,
      fathersname: clientData.fathersname,
      firstname: clientData.firstname,
      lastname: clientData.lastname,
      organization: clientData.organization,
      personalAccountNumber: clientData.personalAccountNumber,
      phoneNumber: clientData.phoneNumber,
      position: clientData.position,
    }),
    headers: {
      "Content-Type": "application/json",
    },
  });
};

export const createClientFl = async (
  clientData: ICreateClientFl
): Promise<ICreateClientFl> => {
  return baseApi("user-management/register/fl", {
    method: "POST",
    body: JSON.stringify({
      lastname: clientData.lastname,
      firstname: clientData.firstname,
      personalAccountNumber: clientData.personalAccountNumber,
      phoneNumber: clientData.phoneNumber,
      email: clientData.email,
    }),
    headers: {
      "Content-Type": "application/json",
    },
  });
};

export const updateClientFl = async (
  clientData: ICreateClientFl
): Promise<ICreateClientFl> => {
  return baseApi("/user-management/edit/fl", {
    method: "PUT",
    body: JSON.stringify({
      id: clientData.id,
      lastname: clientData.lastname,
      firstname: clientData.firstname,
      personalAccountNumber: clientData.personalAccountNumber,
      phoneNumber: clientData.phoneNumber,
      email: clientData.email,
    }),
    headers: {
      "Content-Type": "application/json",
    },
  });
};

export const getClientById = async (clientId: string): Promise<IClientById> => {
  return baseApi(`user-management/ul/personal/area/${clientId}`);
};
