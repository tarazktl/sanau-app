import { frontApi, getBaseApi } from '@/shared';

export const loginUser = async (credentials: {
	login: string;
	password: string;
}): Promise<{
	accessToken: string;
}> => {
	const baseApi = await getBaseApi();
	return baseApi('account/login', {
		method: 'POST',
		body: credentials,
	});
};

export type ActivateOperatorPayload = {
	hash: string;
	login: string;
	password: string;
};

export type ActivateOperatorResponse = {
	message: string;
	// можно расширить, если бэкенд вернёт что-то ещё
};

export const activateOperator = async (
	payload: ActivateOperatorPayload
): Promise<ActivateOperatorResponse> => {
	const baseApi = await getBaseApi();

	return baseApi('account/operator/activation', {
		method: 'PUT',
		body: payload,
	});
};
