import { BaseQueryResponse } from '@/shared';

import { IElectricReadout, IIntegrationResponse } from '../types';

/**
 * Конвертирует ответ интеграции в формат BaseQueryResponse.
 *
 * Формат data[] item в integration и readout идентичен,
 * поэтому конвертация полей не нужна — просто маппим обёртку.
 */
export const convertIntegrationToReadoutPage = (
	response: IIntegrationResponse
): BaseQueryResponse<IElectricReadout> => {
	return {
		data: response.data as unknown as IElectricReadout[],
		elementsSize: response.elementsSize || response.data.length,
		hasNext: response.hasNext,
		page: response.page,
		size: response.size || response.data.length,
		totalElementsOnPage:
			response.totalElementsOnPage || response.data.length,
		totalElements: response.data.length,
		totalPage: response.totalPage || 1,
		numberOfElements: response.data.length,
		hasPrimaryEnergy: response.hasPrimaryEnergy ?? false,
	};
};
