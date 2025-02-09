import { baseApi } from "@/shared";
import { ICurrentUser, ProfileUserHistory } from "../types/current-user-types";

export const getCurrentUser = async (): Promise<ICurrentUser> => {
  const response = await baseApi("admin-system/user-profile");

  return response;
};

export const updateCurrentUser = async (
  body: ICurrentUser
): Promise<ICurrentUser> => {
  const response = await baseApi("admin-system/user-profile/update", {
    method: "POST",
    body,
  });
  return response;
};

export const getProfileHistory = async (): Promise<ProfileUserHistory> => {
  const response = await baseApi(
    "admin-system/user-profile/authentication-history"
  );
  return response;
};
