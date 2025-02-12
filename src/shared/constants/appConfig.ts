export const BASE_API_URL =
  process.env.NEXT_PUBLIC_BASE_PATH ?? "http://89.218.1.74";
  
export const DEFAULT_PORT = "9085";

export const BASE_PATH = `${BASE_API_URL}:${DEFAULT_PORT}/api/v1/`;
export const WEBSOCKET_URL = `ws://${BASE_API_URL}:${DEFAULT_PORT}/web-socket`;

export const NETWORK_SERVER_PORT = "8080";
export const MOBILE_SERVER_PORT = "3002";
export const MOBILE_SERVER_URL = `${BASE_API_URL}:${MOBILE_SERVER_PORT}`;
export const NETWORK_SERVER_URL = `${BASE_API_URL}:${NETWORK_SERVER_PORT}`;
export const CLEVER_SITE_URL = `https://app.cleversite.ru/`;
export const SIDEBAR_WIDTH = "280px";
