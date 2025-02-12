import { setCookie } from "cookies-next";
import { BASE_API_URL } from "./appConfig";

export const AUTH_TOKEN_COOKIE = "sanauToken";

type SetCookieOptions = Parameters<typeof setCookie>[2];

export const AUTH_TOKEN_COOKIE_OPTIONS: SetCookieOptions = {
  path: BASE_API_URL,
  maxAge: 60 * 60 * 24 * 30, // 30 days
  sameSite: "strict",
  secure: process.env.NODE_ENV === "production",
};
