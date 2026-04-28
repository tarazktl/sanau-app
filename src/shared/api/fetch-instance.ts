import { AUTH_TOKEN_COOKIE, BASE_PATH } from "../constants";
import { ofetch } from "ofetch";
import { getClientCookie } from "./get-client-cookie";
import { getServerCookie } from "./get-server-cookie";

const isServer = typeof window === "undefined";

export const authBaseApi = ofetch.create({
  baseURL: BASE_PATH,
});

export async function getBaseApi() {
  const token =
    typeof window === "undefined"
      ? await getServerCookie(AUTH_TOKEN_COOKIE)
      : getClientCookie(AUTH_TOKEN_COOKIE);

  return ofetch.create({
    baseURL: BASE_PATH,
    headers: {
      Authorization: `Bearer ${token}`,
    },
    async onResponseError({ response, error }) {
      throw {
        message: response._data?.message ?? "Неизвестная ошибка",
        status: response.status,
        data: response._data,
      };
    },
  });
}

export const frontApi = ofetch.create({
  baseURL: "/api",
});
