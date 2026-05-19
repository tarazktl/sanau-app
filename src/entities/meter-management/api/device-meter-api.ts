import { BaseQueryResponse } from '@/shared';
import { getBaseApi } from '@/shared/api/fetch-instance';

import { FrequencyType, UpdateFrequencyType } from '../types/contentrator.type';
import { PersonalAccountType } from '../types/personal-account-type';

export const createMeter = async (meter: {
	deviceTypeCode: string;
	folderId: string;
}): Promise<{
	alphaType: boolean;
	connectionType: boolean;
	deviceId: boolean;
	deviceTypeCode: string;
	folderId: string;
	ip: boolean;
	password: boolean;
	port: boolean;
	serial: boolean;
	type: boolean;
	periodType: string;
}> => {
	const baseApi = await getBaseApi();
	return baseApi('meter', {
		method: 'POST',
		body: meter,
	});
};

export type DirectMeterPeriodType = 'legacy' | 'modern';

export const createDirectMeter = async ({
	deviceTypeCode,
	concentratorId,
	serialNumber,
	periodType,
}: {
	deviceTypeCode: string;
	concentratorId: string;
	serialNumber: string;
	periodType: DirectMeterPeriodType;
}): Promise<any> => {
	const baseApi = await getBaseApi();
	return baseApi(`meter/${deviceTypeCode}/direct`, {
		method: 'POST',
		body: {
			concentratorId,
			serialNumber,
			periodType,
		},
	});
};

export const deleteDirectMeter = async ({
	id,
	deviceTypeCode,
}: {
	id: string;
	deviceTypeCode: string;
}): Promise<any> => {
	const baseApi = await getBaseApi();
	return baseApi(`meter/${deviceTypeCode}/direct/${id}`, {
		method: 'DELETE',
	});
};

export const updateMeter = async (meter: any): Promise<any> => {
	const baseApi = await getBaseApi();
	const { deviceTypeCode, folderId, ...rest } = meter;
	return baseApi(`meter`, {
		method: 'PUT',
		body: rest,
		params: {
			deviceTypeCode,
			folderId,
		},
	});
};

export const synchronizationConcentrator = async ({
	deviceTypeCode,
	folderId,
}: {
	deviceTypeCode: string;
	folderId: string;
}): Promise<any> => {
	const baseApi = await getBaseApi();
	return baseApi(`/synchronization-concentrator/${folderId}`, {
		method: 'POST',
		params: {
			deviceTypeCode,
		},
	});
};

export const deleteMeter = async ({
	id,
	deviceTypeCode,
}: {
	id: string;
	deviceTypeCode: string;
}): Promise<any> => {
	const baseApi = await getBaseApi();
	return baseApi(`meter/${deviceTypeCode}/${id}`, {
		method: 'DELETE',
	});
};

export const getMeters = async ({
	deviceTypeCode,
}: {
	deviceTypeCode: string;
}): Promise<any> => {
	const baseApi = await getBaseApi();
	return baseApi(`meter/${deviceTypeCode}/meters`, {
		method: 'GET',
	});
};

export const getMeter = async ({
	id,
	deviceTypeCode,
}: {
	id: string;
	deviceTypeCode: string;
}): Promise<
	{
		title: string;
		value: string;
		frequencyReading: number;
		frequencySynchronization: string[];
	}[]
> => {
	const baseApi = await getBaseApi();
	return baseApi(`meter/${deviceTypeCode}/${id}`, {
		method: 'GET',
	});
};

export const activateMeter = async ({
	id,
	deviceTypeCode,
}: {
	id: string;
	deviceTypeCode: string;
}): Promise<any> => {
	const baseApi = await getBaseApi();
	return baseApi(`meter/${deviceTypeCode}/${id}/activate`, {
		method: 'POST',
	});
};

export const deactivateMeter = async ({
	id,
	deviceTypeCode,
}: {
	id: string;
	deviceTypeCode: string;
}): Promise<any> => {
	const baseApi = await getBaseApi();
	return baseApi(`meter/${deviceTypeCode}/${id}/deactivate`, {
		method: 'POST',
	});
};

export const getMeterTableColumns = async ({
	deviceTypeCode,
}: {
	deviceTypeCode: string;
}): Promise<any> => {
	const baseApi = await getBaseApi();
	return baseApi(`meter/table-columns`, {
		method: 'GET',
		params: {
			deviceTypeCode,
		},
	});
};

export const getMeterTableData = async ({
	deviceTypeCode,
	folderId,
	page,
	size,
	searchText,
	searchType,
}: {
	deviceTypeCode: string;
	folderId: string;
	page: number;
	size: number;
	searchText: string;
	searchType: string;
}): Promise<BaseQueryResponse<any, 'content'>> => {
	const baseApi = await getBaseApi();
	return baseApi(`meter/table-data`, {
		method: 'GET',
		params: {
			folderId,
			pageNumber: page,
			pageSize: size,
			searchText,
			searchType,
			deviceTypeCode,
		},
	});
};

export const downloadMeterTableExcel = async ({
	deviceTypeCode,
	folderId,
}: {
	deviceTypeCode: string;
	folderId: string;
}): Promise<Blob> => {
	const baseApi = await getBaseApi();
	return baseApi(`meter/table-data/excel`, {
		method: 'GET',
		responseType: 'blob',
		params: {
			deviceTypeCode,
			folderId,
		},
	});
};

export const getMeterDetailWithFolderMetedId = async ({
	deviceTypeCode,
	meterId,
}: {
	deviceTypeCode: string;
	meterId: string;
}): Promise<any> => {
	const baseApi = await getBaseApi();
	return baseApi(`meter/detail/${deviceTypeCode}/${meterId}`, {
		method: 'GET',
	});
};

export const updateMeterDetail = async ({
	body,
	id,
	deviceTypeCode,
}: {
	body: any;
	id: string;
	deviceTypeCode: string;
}): Promise<any> => {
	const baseApi = await getBaseApi();
	return baseApi(`meter/detail/${deviceTypeCode}/${id}`, {
		method: 'PUT',
		body,
	});
};

export const updatePersonalAccountInMeter = async ({
	body,
	id,
	deviceTypeCode,
}: {
	body: PersonalAccountType;
	id: string;
	deviceTypeCode: string;
}): Promise<any> => {
	const baseApi = await getBaseApi();
	return baseApi(`meter/${deviceTypeCode}/${id}/personal-account`, {
		method: 'PUT',
		body,
	});
};

export const getPersonalAccount = async ({
	id,
	deviceTypeCode,
}: {
	id: string;
	deviceTypeCode: string;
}): Promise<PersonalAccountType> => {
	const baseApi = await getBaseApi();
	return baseApi(`meter/${deviceTypeCode}/${id}/personal-account`, {
		method: 'GET',
	});
};

export const getAlphaMeterTypes = async (): Promise<{ types: string[] }> => {
	const baseApi = await getBaseApi();
	return baseApi(`alpha-meter/type`, {
		method: 'GET',
	});
};

export const getConnectionTypes = async ({
	alphaType,
}: {
	alphaType: string;
}): Promise<{ connectionTypes: { name: string; text: string }[] }> => {
	const baseApi = await getBaseApi();
	return baseApi(`connection-type`, {
		method: 'GET',
		params: {
			alphaType,
		},
	});
};

export const updateCoefTransform = async ({
	meterId,
	coef1,
	coef2,
	isMain,
	isFider,
	deviceType,
}: {
	meterId: string;
	coef1: number;
	coef2: number;
	isMain: boolean;
	isFider: boolean | 'true' | 'false';
	deviceType: string;
}): Promise<any> => {
	const baseApi = await getBaseApi();
	return baseApi(`admin-system/set-main`, {
		method: 'POST',
		body: {
			meterId,
			coef1,
			coef2,
			isMain,
			isFider,
			deviceType,
		},
	});
};

export const editDeviceIpGroup = async ({
	id,
	ip,
	deviceType,
}: {
	id: string;
	ip: string;
	deviceType: 'uspd' | 'alpha' | 'gprs';
}): Promise<any> => {
	const baseApi = await getBaseApi();
	return baseApi(`meter/change/ip`, {
		method: 'POST',
		body: {
			id,
			newIp: ip,
			deviceType,
		},
	});
};

export const updateFrequencyReading = async ({
	id,
	frequencyReading,
}: {
	id: string;
	frequencyReading: number;
}): Promise<any> => {
	const baseApi = await getBaseApi();
	return baseApi(`concentrator/frequency-reading`, {
		method: 'PUT',
		body: {
			id,
			frequencyReading,
		},
	});
};

export const updateFrequencySynchronization = async ({
	id,
	frequencySynchronization,
}: {
	id: string;
	frequencySynchronization: string[];
}): Promise<any> => {
	const baseApi = await getBaseApi();
	return baseApi(`concentrator/frequency-synchronization`, {
		method: 'PUT',
		body: {
			id,
			frequencySynchronization,
		},
	});
};

//concentrator/frequency/{id}

export const getFrequency = async ({
	id,
}: {
	id: string;
}): Promise<FrequencyType> => {
	const baseApi = await getBaseApi();
	return baseApi(`concentrator/frequency/${id}`, {
		method: 'GET',
	});
};

export const updateFrequency = async ({
	id,
	body,
}: {
	id: string;
	body: UpdateFrequencyType;
}): Promise<any> => {
	const baseApi = await getBaseApi();
	return baseApi(`concentrator/frequency/${id}`, {
		method: 'PUT',
		body: {
			frequencyReading: body.frequencyReading,
			frequencySynchronization: body.frequencySynchronization,
		},
	});
};

// reloadUspdMeterList: builder.mutation<
// void,
// {
//   ip: string;
//   port: string;
// }
// >({
// query: (body) => ({
//   url: `/admin-system/update/concentrator/meters`,
//   method: 'POST',
//   body,
// }),
// transformErrorResponse: (response) => {
//   const errorResponse: TRtkQueryErrorResponse = {};

//   const responseData = response.data as { message: string };

//   errorResponse.message = responseData.message;

//   return errorResponse;
// },

export const reloadUspdMeterList = async ({
	ip,
	port,
}: {
	ip: string;
	port: string;
}): Promise<any> => {
	const baseApi = await getBaseApi();
	return baseApi(`admin-system/update/concentrator/meters`, {
		method: 'POST',
		body: {
			ip,
			port,
		},
	});
};

export const replaceMeter = async ({
	folderId,
	meterId,
	newSerialNumber,
	periodType,
	phaseType,
	deviceTypeCode,
}: {
	folderId: string;
	meterId: string;
	newSerialNumber: string;
	periodType: 'legacy' | 'modern';
	phaseType: 'ONE_PHASE' | 'THREE_PHASE';
	deviceTypeCode: string;
}): Promise<{
	message: string;
	oldSerial: string;
	newSerial: string;
	position: number;
	totalMeters: number;
}> => {
	const baseApi = await getBaseApi();
	return baseApi(`meter/${deviceTypeCode}/replace`, {
		method: 'POST',
		body: {
			folderId,
			meterId,
			newSerialNumber,
			periodType,
			phaseType,
		},
	});
};

// ⬇️ вверху: импорт для FormData не нужен, но пригодится тип
export type UploadPersonsExcelType =
	| 'gprs'
	| 'network'
	| 'uspd'
	| 'dinrail'
	| 'otan'
	| 'bluetooth'
	| 'water-lorawan'
	| 'gas-2'
	| 'dlms-uspd'
	| 'dlms-otan'
	| 'dlms-otan-dynamic'
	| 'alpha-meter'
	| 'warm';

export type ReportImportResponse = {
	totalCount: number;
	success: number;
	// при необходимости добавьте ещё поля из бэка (ошибки/лог и т.д.)
};

export const uploadPersonsExcel = async ({
	file,
	type,
	folderId,
}: {
	file: File;
	type: UploadPersonsExcelType;
	folderId: string;
}): Promise<ReportImportResponse> => {
	const baseApi = await getBaseApi();
	const formData = new FormData();
	formData.append('file', file);
	formData.append('type', type);
	formData.append('folderId', folderId);

	return baseApi('upload/excel/user-info', {
		method: 'POST',
		body: formData,
		// fetch-instance уже должен уметь с FormData (не ставьте Content-Type вручную)
	});
};
