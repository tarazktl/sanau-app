import { getBaseApi } from '@/shared';

import {
	BulkPrefixResultDto,
	CreateFolderType,
	DeviceType,
	FolderStructure,
	UpdateFolderType,
} from '../types/meter-management-type';

export const getDeviceTypes = async (
	meterType: string
): Promise<DeviceType[]> => {
	const baseApi = await getBaseApi();
	return baseApi('device-types', {
		method: 'GET',
		params: {
			meterType,
		},
	});
};

export const getFolderStructure = async ({
	searchText,
	parentId,
	deviceTypeCode,
}: {
	searchText?: string;
	parentId?: string | null;
	deviceTypeCode: string;
}): Promise<FolderStructure[]> => {
	const baseApi = await getBaseApi();
	return baseApi('device-type/folder', {
		method: 'GET',
		params: {
			searchText,
			parentId,
			deviceTypeCode,
		},
	});
};

export const createFolder = async (
	body: CreateFolderType
): Promise<FolderStructure> => {
	const baseApi = await getBaseApi();
	return baseApi('device-type/folder', {
		method: 'POST',
		body,
	});
};

export const updateFolder = async (body: UpdateFolderType) => {
	const { id, ...rest } = body;
	const baseApi = await getBaseApi();
	return baseApi(`device-type/folder/${id}`, {
		method: 'PUT',
		body: rest,
	});
};

export const deleteMeter = async ({
	id,
	deviceTypeCode,
}: {
	id: string;
	deviceTypeCode: string;
}) => {
	const baseApi = await getBaseApi();
	return baseApi(`meter/${deviceTypeCode}/${id}`, {
		method: 'DELETE',
	});
};

export const deleteFolder = async ({
	id,
	deviceTypeCode,
}: {
	id: string;
	deviceTypeCode: string;
}) => {
	const baseApi = await getBaseApi();
	return baseApi(`device-type/${deviceTypeCode}/${id}`, {
		method: 'DELETE',
	});
};

export const moveFolder = async ({
	id,
	parentId,
}: {
	id: string;
	parentId: string | null;
}): Promise<void> => {
	const baseApi = await getBaseApi();
	return baseApi('device-type/folder/move', {
		method: 'POST',
		body: {
			id,
			parentId,
		},
	});
};

// URL:

// POST /api/v1/upload/excel/{deviceType}/bulk-prefix

// PathVariable:

// deviceType (string, обязательно)

// Примеры: "dlms-uspd", "gprs", "dinrail" и т.д. — тип устройства, под который идет обработка.

// Query-параметры:

// folderId (UUID, обязательно)

// Body (multipart/form-data):

// file (MultipartFile, обязательно)

// Excel-файл (.xlsx) с ЛИСТОМ №0, где:

// Первая строка — заголовки (игнорируется).

// Начиная со второй строки:

// Колонка A (index 0): serialWithoutPrefix — серийный без префикса.

// Колонка B (index 1): serialWithPrefix — серийный с префиксом.

// Успешный ответ (200 OK):

// Тело ответа — прозрачно проксируется от metric-service (JSON BulkPrefixResultDto), например:

//   {
//     "totalCount": 10,
//     "success": 7,
//     "error": 3,
//     "meters": [
//       {
//         "serialWithoutPrefix": "123456",
//         "serialWithPrefix": "KZ-123456",
//         "status": true,
//         "message": "Успешно"
//       },
//       {
//         "serialWithoutPrefix": "654321",
//         "serialWithPrefix": "KZ-654321",
//         "status": false,
//         "message": "Дубликат серийного номера"
//       }
//     ]
//   }

export const uploadExcelBulkPrefix = async ({
	deviceType,
	folderId,
	file,
}: {
	deviceType: string;
	folderId: string;
	file: File;
}): Promise<BulkPrefixResultDto> => {
	const baseApi = await getBaseApi();
	const formData = new FormData();
	formData.append('file', file);
	return baseApi(`upload/excel/${deviceType}/bulk-prefix`, {
		method: 'POST',
		params: {
			folderId,
		},
		body: formData,
	});
};
