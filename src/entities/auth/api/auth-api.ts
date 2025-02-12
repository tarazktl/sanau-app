import { baseApi, frontApi } from "@/shared";

export const loginUser = async (credentials: {
  login: string;
  password: string;
}): Promise<{
  accessToken: string;
}> => {
  return frontApi("auth/sign-in", {
    method: "POST",
    body: credentials,
  });
};
