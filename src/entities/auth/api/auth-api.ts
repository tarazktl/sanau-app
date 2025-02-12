import { frontApi, getBaseApi } from "@/shared";

export const loginUser = async (credentials: {
  login: string;
  password: string;
}): Promise<{
  accessToken: string;
}> => {
  const baseApi = await getBaseApi();
  return baseApi("account/login", {
    method: "POST",
    body: credentials,
  });
};
