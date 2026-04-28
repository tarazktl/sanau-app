import { getBaseApi } from '@/shared';
import { BASE_PATH } from '@/shared/constants';

import { DownloadReportParam } from '../types/report-type';
import { ReportTask } from '../types/async-report';

export type StartAsyncReportParam = DownloadReportParam & {
	reportName: string;
};

/** POST /record/read/group/async — запустить фоновое формирование */
export const startAsyncReport = async (
	body: StartAsyncReportParam
): Promise<ReportTask> => {
	const baseApi = await getBaseApi();
	const response = await baseApi<ReportTask>('record/read/group/async', {
		method: 'POST',
		body: {
			...body,
			from: body.from ? new Date(body.from).toISOString() : null,
			to: body.to ? new Date(body.to).toISOString() : null,
		},
	});

	// Бэк на POST возвращает только {taskId, status, createdAt},
	// без reportName и progress. Дозаполняем из тела запроса,
	// чтобы карточка в трекере сразу показывалась с названием.
	return {
		...response,
		reportName: response.reportName ?? body.reportName,
		progress: response.progress ?? 0,
	};
};

/** GET /record/read/group/async/tasks — список задач текущего пользователя */
export const getAsyncTasks = async (): Promise<ReportTask[]> => {
	const baseApi = await getBaseApi();
	return baseApi('record/read/group/async/tasks', {
		method: 'GET',
	});
};

/** GET /record/read/group/async/tasks/{taskId}/status — статус задачи */
export const getAsyncTaskStatus = async (
	taskId: string
): Promise<ReportTask> => {
	const baseApi = await getBaseApi();
	return baseApi(`record/read/group/async/tasks/${taskId}/status`, {
		method: 'GET',
	});
};

/** POST /record/read/group/async/tasks/{taskId}/cancel — отменить задачу */
export const cancelAsyncTask = async (
	taskId: string
): Promise<ReportTask> => {
	const baseApi = await getBaseApi();
	return baseApi(`record/read/group/async/tasks/${taskId}/cancel`, {
		method: 'POST',
	});
};

/**
 * Бэк отдаёт fileUrl как `/api/v1/record/read/...`, а в BASE_PATH уже
 * зашит `/api/v1/`. ofetch использует joinURL, поэтому без нормализации
 * получается двойной префикс `/api/v1/api/v1/...`.
 */
const normalizeFileUrl = (fileUrl: string): string => {
	return fileUrl.replace(/^\/?api\/v\d+\//, '').replace(/^\/+/, '');
};

/** Скачать файл по fileUrl (относительный путь от BASE_PATH) */
export const downloadAsyncReportFile = async (
	fileUrl: string
): Promise<Blob> => {
	const baseApi = await getBaseApi();
	return baseApi(normalizeFileUrl(fileUrl), {
		method: 'GET',
		responseType: 'blob',
	});
};
