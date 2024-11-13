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

interface OFetchOptions extends Omit<RequestInit, "body"> {
  body?: FormData | Record<string, any>;
}

export const oFetch = async (
  url: string,
  options: OFetchOptions = {},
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
  } else if (options.body && typeof options.body === "object") {
    headers["Content-Type"] = "application/json";
  }

  const queryString = params ? `?${createQueryString(params)}` : "";

  const res = await fetch(`${BASE_PATH}${url}${queryString}`, {
    ...options,
    body:
      options.body instanceof FormData
        ? options.body
        : options.body
        ? JSON.stringify(options.body)
        : undefined,
    headers,
  });

  if (!res.ok) {
    throw new Error("Network response was not ok");
  }

  // Проверяем, есть ли тело ответа
  const contentLength = res.headers.get("Content-Length");
  if (res.status === 204 || contentLength === "0") {
    // Нет содержимого для парсинга
    return null;
  }

  // Проверяем тип содержимого
  const contentType = res.headers.get("Content-Type");

  if (!contentType) {
    const text = await res.text();
    return text;
  }

  // if (contentType && contentType.includes("application/json")) {
  //   console.log("json", res.json());

  //   try {
  //     return await res.json();
  //   } catch (error) {
  //     const errorMessage = error as Error;
  //     const errorText = await res.text();
  //     throw new Error(
  //       `Failed to parse JSON: ${errorMessage.message}. Response: ${errorText}`
  //     );
  //   }
  // } else {
  //   // Обрабатываем случаи, когда ответ не в формате JSON

  //   console.log("text", res.text());

  //   const text = await res.text();
  //   return text;
  // }

  return res.json();
};
