import { AUTH_TOKEN_COOKIE, BASE_API_URL, BASE_PATH } from "../constants";
import { getCookie } from "cookies-next";

function normalizeHeaders(
  headersInit: HeadersInit | undefined
): Record<string, string> {
  const headers: Record<string, string> = {};

  if (headersInit instanceof Headers) {
    headersInit.forEach((value, key) => {
      headers[key] = value;
    });
  } else if (Array.isArray(headersInit)) {
    headersInit.forEach(([key, value]) => {
      headers[key] = value;
    });
  } else if (headersInit) {
    Object.assign(headers, headersInit);
  }

  return headers;
}

const isServer = typeof window === "undefined";
const createQueryString = (params: Record<string, any>): string => {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) {
      // Если значение - объект, добавляем каждый его ключ как отдельный параметр
      if (typeof value === "object" && !Array.isArray(value)) {
        Object.entries(value).forEach(([nestedKey, nestedValue]) => {
          query.append(`${key}[${nestedKey}]`, String(nestedValue));
        });
      } else {
        query.append(key, String(value));
      }
    }
  });

  return query.toString();
};

export const oFetch = async (
  url: string,
  options: RequestInit = {},
  params?: Record<string, any>
) => {
  let authorization = "";

  // Check if we are on the server

  if (isServer) {
    const { cookies } = await import("next/headers");
    const cookieStore = await cookies();

    const token = cookieStore.get(AUTH_TOKEN_COOKIE)?.value;

    if (token) {
      authorization = `Bearer ${token}`;
    }
  } else {
    const token = getCookie(AUTH_TOKEN_COOKIE);

    if (token) {
      authorization = `Bearer ${token}`;
    }
  }

  const headers = normalizeHeaders(options.headers);
  headers.Authorization = authorization;

  if (options.body instanceof FormData) {
    delete headers["Content-Type"];
  }

  const queryString = params ? `?${createQueryString(params)}` : "";

  const res = await fetch(`${BASE_PATH}${url}${queryString}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    throw new Error("Network response was not ok");
  }

  return res.json();
};
