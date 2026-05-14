import { getBaseApi } from "@/shared";
import { ICurrentUser, ProfileUserHistory } from "../types/current-user-types";

export const getCurrentUser = async (): Promise<ICurrentUser> => {
  const baseApi = await getBaseApi();
  const response = await baseApi("admin-system/user-profile");

  return response;
};

export const updateCurrentUser = async (
  body: Omit<ICurrentUser, "privileges" | "role">
): Promise<ICurrentUser> => {
  const baseApi = await getBaseApi();
  const response = await baseApi("admin-system/user-profile/update", {
    method: "POST",
    body,
  });
  return response;
};

export const getProfileHistory = async (): Promise<ProfileUserHistory> => {
  const baseApi = await getBaseApi();
  const response = await baseApi(
    "admin-system/user-profile/authentication-history"
  );
  return response;
};
