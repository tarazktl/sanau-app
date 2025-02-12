import { getBaseApi } from "@/shared";
import {
  IAccessTemplate,
  ICreateAccessTemplate,
  IPrivileges,
  IUpdateAccessTemplate,
} from "../types/access-template-type";

export const getAccessTemplates = async (
  searchText: string
): Promise<IAccessTemplate[]> => {
  const baseApi = await getBaseApi();
  return baseApi("access-templates", {
    params: {
      searchText: searchText,
    },
  });
};

export const getAccessTemplateById = async (
  id: string
): Promise<IAccessTemplate> => {
  const baseApi = await getBaseApi();
  return baseApi(`access-templates/${id}`);
};

export const createAccessTemplate = async (
  body: ICreateAccessTemplate
): Promise<IAccessTemplate> => {
  const baseApi = await getBaseApi();
  return baseApi("access-templates", { method: "POST", body });
};

export const updateAccessTemplate = async (
  body: IUpdateAccessTemplate
): Promise<IAccessTemplate> => {
  const { id, ...rest } = body;
  const baseApi = await getBaseApi();
  return baseApi(`access-templates/${id}`, { method: "PUT", body: rest });
};

export const deleteAccessTemplateById = async (
  id: string
): Promise<IAccessTemplate> => {
  const baseApi = await getBaseApi();
  return baseApi(`access-templates/${id}`, { method: "DELETE" });
};

export const updateOperatorPrivileges = async (
  ids: string[],
  privileges: IPrivileges[]
): Promise<void> => {
  const baseApi = await getBaseApi();
  return baseApi("operator-privileges", {
    method: "POST",
    body: { ids, privileges },
  });
};
