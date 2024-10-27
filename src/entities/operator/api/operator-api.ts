import { BaseQueryResponse, IPagination, oFetch, PAGE_SIZE } from "@/shared";
import { IOperator, IOperatorPermissionGroup } from "../types";

export const getOperators = async ({
  page,
  ...params
}: IPagination & {
  status: string[];
  createFrom: string | null;
  query: string;
  privileges: string[];
  createTo: string | null;
  sortBy?: string;
}): Promise<BaseQueryResponse<IOperator>> => {
  return oFetch(
    "operators",
    {
      method: "GET",
    },
    {
      page,
      sortBy: "asd",
      size: PAGE_SIZE,
      ...params,
    }
  );
};

export const deleteOperator = async (id: string): Promise<void> => {
  return oFetch(
    "admin-system/operators/delete/by/id",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    },
    {
      id,
    }
  );
};

export const getOperatorById = async (id: string): Promise<IOperator> => {
  return oFetch(`operators/${id}`, {
    method: "GET",
  });
};

export const createOperator = async (body: IOperator): Promise<void> => {
  return oFetch(
    "admin-system/register/operator",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    },
    body
  );
};

export const updateOperator = async (body: IOperator): Promise<void> => {
  return oFetch(
    "admin-system/operators/edit",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    },
    body
  );
};

export const getAllgroups = async (): Promise<IOperatorPermissionGroup> => {
  return oFetch("admin-system/group/meter/permission/get-all-group", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });
};

export const getAccessibleGroups = async (login: string): Promise<string[]> => {
  return oFetch(
    "admin-system/group/meter/permission/get-groups-of-users",
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    },
    {
      login,
    }
  );
};

export const updatePermission = async ({
  groupId,
  operatorEmail,
  accessible,
}: {
  groupId: string;
  operatorEmail: string;
  accessible: boolean;
}): Promise<void> => {
  return oFetch(
    `admin-system/group/meter/permission/update-groups-by-login/${operatorEmail}/group/${groupId}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
    },
    {
      accessible,
    }
  );
};

export const downloadOperatorExcel = async (): Promise<any> => {
  return oFetch(
    "admin-system/operators/list/excel",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    },
    {
      responseType: "blob",
    }
  );
};

export const updateAllPermission = async (): Promise<void> => {
  return oFetch(
    "admin-system/group/meter/permission/update-groups-by-login",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    },
    {
      uuidListGroup: [
        "5c94e4b4-08c8-42d0-88f8-1f22beea2334",
        "46e7dbaa-10b4-4736-9f8c-d38a4b40a15d",
        "18de8dd8-8704-4ca5-8398-86b37dcf2cae",
      ],
      login: "baha",
    }
  );
};
