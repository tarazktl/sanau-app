import { oFetch } from "@/shared";

export const loginUser = async (credentials: {
  login: string;
  password: string;
}): Promise<{
  accessToken: string;
}> => {
  return oFetch("account/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });
};
