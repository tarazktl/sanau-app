import { TMeterStatus } from '@/entities/meter-structure/types/structureType';

import {
	BaseQueryResponse,
	IPagination,
	PAGE_SIZE,
	TElectricDeviceType,
	TMeterType,
	getBaseApi,
} from '@/shared';

import {
	IElectricReadout,
	IGasReadout,
	IIntegrationResponse,
	IReadoutFilterToken,
	IWarmReadout,
	IWaterReadout,
} from '../types';
import { DetailMeterInfo, IReadoutMeter } from '../types/readout-meter-type';
import { SearchField } from '../types/search-field-types';

const SORT_COLUMNS = [
	'title',
	'serialNumber',
	'personalAccountNumber',
	'lastFixDate',
	'relay',
	'isActive',
	'substationName',
] as const;
const SORT_DIRECTIONS = ['asc', 'desc'] as const;

export type ReadoutSortColumn = (typeof SORT_COLUMNS)[number];
export type ReadoutSortDirection = (typeof SORT_DIRECTIONS)[number];

export const getReadoutMeters = async ({
	meterId,
	searchText,
	searchField,
	meterStatus,
	page,
	recordsPerPage,
	meterType,
	sortColumn,
	sortDirection,
}: {
	meterId: string | null;
	searchText: string;
	searchField: SearchField;
	meterStatus: TMeterStatus;
	recordsPerPage: number;
	meterType: TElectricDeviceType | string;
	sortColumn?: ReadoutSortColumn | null;
	sortDirection?: ReadoutSortDirection | null;
} & IPagination): Promise<BaseQueryResponse<IReadoutMeter>> => {
	const baseApi = await getBaseApi();
	const params: Record<string, string | number> = {
		field: searchField,
		query: searchText,
		key: meterId || '',
		status: meterStatus,
		page,
		size: recordsPerPage,
		type: meterType,
	};
	if (
		sortColumn &&
		SORT_COLUMNS.includes(sortColumn as (typeof SORT_COLUMNS)[number]) &&
		sortDirection &&
		SORT_DIRECTIONS.includes(sortDirection as (typeof SORT_DIRECTIONS)[number])
	) {
		params.sortColumn = sortColumn;
		params.sortDirection = sortDirection;
	}
	return baseApi('admin-system/group/meter/united/meter/by/key/search', {
		method: 'GET',
		params,
	});
};

export const getAllReadoutMeterIds = async ({
	meterId,
	status,
}: {
	meterId: string;
	status: TMeterStatus;
}): Promise<string[]> => {
	const baseApi = await getBaseApi();
	return baseApi('admin-system/group/meter/ids/by-parent-key', {
		method: 'GET',
		params: {
			uuid: meterId || '',
			status,
		},
	});
};

export const getMeterInfo = async (
	meterId: string | null,
	type: string | null
): Promise<DetailMeterInfo> => {
	const baseApi = await getBaseApi();
	return baseApi('read-data/info', {
		method: 'GET',
		params: {
			id: meterId || '',
			type: type,
		},
	});
};

export const getMeterInfoByMeterIds = async (
	meterIds: string
): Promise<IReadoutMeter[]> => {
	const baseApi = await getBaseApi();
	return baseApi('admin-system/id/by-meter', {
		method: 'GET',
		params: {
			meterIds: meterIds,
		},
	});
};

export const getReadout = async ({
	meterType,
	page,
	parameterValue,
	timeType,
	dateFrom,
	dateTo,
	token,
	deviceType,
	meterId,
}: {
	meterType: TElectricDeviceType | string;
	page: number;
	parameterValue: string;
	timeType: string;
	dateFrom: string | null;
	dateTo: string | null;
	token: string;
	deviceType: string;
	meterId: string | null;
}): Promise<
	BaseQueryResponse<
		IElectricReadout | IWarmReadout | IWaterReadout | IGasReadout
	>
> => {
	const baseApi = await getBaseApi();
	return baseApi('readout', {
		method: 'GET',
		params: {
			token,
			meterType,
			page,
			parameterValue,
			timeType,
			dateFrom:
				timeType === 'CURRENT'
					? null
					: dateFrom
						? new Date(dateFrom).toISOString()
						: null,
			dateTo:
				timeType === 'CURRENT'
					? null
					: dateTo
						? new Date(dateTo).toISOString()
						: null,
			deviceType,
			size: PAGE_SIZE,
			meterId,
		},
	});
};

export const getReadoutIntegration = async (credentials: {
	dateFrom: string | null;
	dateTo: string | null;
	timeType: string;
	meterIds: string[];
	meterType: TMeterType | string;
	parameterValue: string;
}): Promise<IIntegrationResponse> => {
	const baseApi = await getBaseApi();
	return baseApi('readout/integration', {
		method: 'POST',
		params: {
			meterType: credentials.meterType,
		},
		body: {
			meterIds: credentials.meterIds,
			dateFrom:
				credentials.timeType === 'CURRENT'
					? null
					: credentials.dateFrom
						? new Date(credentials.dateFrom).toISOString()
						: null,
			dateTo:
				credentials.timeType === 'CURRENT'
					? null
					: credentials.dateTo
						? new Date(credentials.dateTo).toISOString()
						: null,
			timeType: credentials.timeType,
			parameterValue: credentials.parameterValue,
		},
	});
};

export const getMeterIdsToken = async ({
	meterIds,
}: {
	meterIds: string[];
}): Promise<{ token: string }> => {
	const baseApi = await getBaseApi();
	return baseApi('readout/token', {
		method: 'POST',
		body: {
			meterIds,
		},
	});
};

export const getReadoutFilterToken = async ({
	meterIdsToken,
}: {
	meterIdsToken: string;
}): Promise<{ data: IReadoutFilterToken[] }> => {
	const baseApi = await getBaseApi();
	return baseApi('readout/token', {
		method: 'GET',
		params: {
			token: meterIdsToken,
		},
	});
};

export const getPieGraph = async ({
	meterId,
	deviceType,
}: {
	meterId: string;
	deviceType: string;
}): Promise<{
	degreeUA: number;
	degreeUB: number;
	degreeUC: number;
	degreeIA: number;
	degreeIB: number;
	degreeIC: number;
	ua: number;
	ub: number;
	uc: number;
	ia: number;
	ib: number;
	ic: number;
}> => {
	const baseApi = await getBaseApi();
	return baseApi('graph-data/vector', {
		method: 'GET',
		params: {
			id: meterId,
			deviceType,
		},
	});
};

export const getReadoutExcel = async ({
	meterType,
	dateFrom,
	dateTo,
	timeType,
	token,
	meterIds,
}: {
	meterType: string;
	dateFrom: string;
	dateTo: string;
	timeType: string;
	token: string;
	meterIds: string[];
}): Promise<Blob> => {
	const baseApi = await getBaseApi();
	return baseApi(`readout/${meterType}/excel`, {
		method: 'POST',
		responseType: 'blob',
		body: {
			dateFrom: dateFrom ? new Date(dateFrom).toISOString() : null,
			dateTo: dateTo ? new Date(dateTo).toISOString() : null,
			timeType,
			token,
			meterIds,
		},
	});
};
