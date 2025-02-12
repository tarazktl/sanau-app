import {
  BaseQueryResponse,
  IPagination,
  PAGE_SIZE,
  getBaseApi,
} from "@/shared";
import {
  ICreateOperator,
  IOperator,
  IOperatorPermissionGroup,
  IUpdateOperator,
} from "../types";

export const getOperators = async ({
  page,
  ...params
}: IPagination & {
  query: string;
}): Promise<BaseQueryResponse<IOperator>> => {
  const baseApi = await getBaseApi();
  return baseApi("operators", {
    method: "GET",
    params: {
      page,
      sortBy: "asc",
      size: PAGE_SIZE,
      privileges: "",
      //
      // createFrom: new Date(new Date().setFullYear(new Date().getFullYear() - 1)).toISOString(),
      // createTo: new Date().toISOString(),
      // status: null,
      ...params,
    },
  });
};

export const deleteOperator = async (id: string): Promise<void> => {
  const baseApi = await getBaseApi();
  return baseApi("admin-system/operators/delete/by/id", {
    method: "POST",
    params: {
      id,
    },
  });
};

export const getOperatorById = async (id: string): Promise<IOperator> => {
  const baseApi = await getBaseApi();
  return baseApi(`operators/${id}`, {
    method: "GET",
    params: {
      id,
    },
  });
};

export const createOperator = async (
  body: ICreateOperator
): Promise<{
  message: string;
}> => {
  const baseApi = await getBaseApi();
  return baseApi("operators", {
    method: "POST",
    body,
  });
};

export const updateOperator = async (
  body: IUpdateOperator
): Promise<{
  message: string;
}> => {
  const { id, ...rest } = body;
  const baseApi = await getBaseApi();
  return baseApi(`operators/${id}`, {
    method: "PUT",
    body: {
      ...rest,
    },
  });
};
export const getPrivileges = async (): Promise<{
  [key: string]: { id: string; code: string; name: string }[];
}> => {
  const baseApi = await getBaseApi();
  return baseApi("privileges", {
    method: "GET",
  });
};

export const getAllGroups = async (): Promise<IOperatorPermissionGroup> => {
  const baseApi = await getBaseApi();
  return baseApi("admin-system/group/meter/permission/get-all-group", {
    method: "GET",
  });
};

export const getAccessibleGroups = async (login: string): Promise<string[]> => {
  const baseApi = await getBaseApi();
  return baseApi("admin-system/group/meter/permission/get-groups-of-users", {
    method: "GET",
    params: {
      login,
    },
  });
};

export const updatePermission = async ({
  login,
  uuidListGroup,
}: {
  login: string;
  uuidListGroup: string[];
}): Promise<void> => {
  const baseApi = await getBaseApi();
  return baseApi(`admin-system/group/meter/permission/update-groups-by-login`, {
    method: "POST",
    body: {
      login,
      uuidListGroup,
    },
  });
};

export const downloadOperatorExcel = async (): Promise<any> => {
  const baseApi = await getBaseApi();
  return baseApi("admin-system/operators/list/excel", {
    method: "POST",
    responseType: "blob",
  });
};

export const updateAllPermission = async (): Promise<void> => {
  const baseApi = await getBaseApi();
  return baseApi("admin-system/group/meter/permission/update-groups-by-login", {
    method: "POST",
    body: {
      uuidListGroup: [
        "5c94e4b4-08c8-42d0-88f8-1f22beea2334",
        "46e7dbaa-10b4-4736-9f8c-d38a4b40a15d",
        "18de8dd8-8704-4ca5-8398-86b37dcf2cae",
      ],
      login: "baha",
    },
  });
};
