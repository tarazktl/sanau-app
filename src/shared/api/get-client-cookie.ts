import { getCookie, setCookie } from 'cookies-next/client';

export const getClientCookie = (key: string) => {
	return getCookie(key) || null;
};

export const setClientCookie = (key: string, value: string) => {
	setCookie(key, value);
};
