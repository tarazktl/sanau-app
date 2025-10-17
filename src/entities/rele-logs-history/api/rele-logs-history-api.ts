import { BaseQueryResponse, getBaseApi } from '@/shared';

import { IRelayLogsHistory } from '../types/rele-logs-history-types';

export const getRelayLogsHistory = async ({
	page = 0,
	pageSize = 20,
	searchText = '',
	action = '',
}: {
	page?: number;
	pageSize?: number;
	sortBy?: string;
	searchText?: string;
	action?: string;
}): Promise<BaseQueryResponse<IRelayLogsHistory>> => {
	const baseApi = await getBaseApi();
	return baseApi(`logs/relay-history`, {
		method: 'GET',
		params: {
			page,
			pageSize,
			searchText,
			action,
		},
	});
};
