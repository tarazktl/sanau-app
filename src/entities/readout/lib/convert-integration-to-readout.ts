import { BaseQueryResponse } from '@/shared';

import {
	IElectricReadout,
	IIntegrationEnergy,
	IIntegrationPower,
	IIntegrationReadoutItem,
	IIntegrationResponse,
	IPositiveActiveEnergy,
	IPower,
} from '../types';

/**
 * Конвертирует IIntegrationEnergy → IPositiveActiveEnergy (и аналогичные типы энергии).
 */
const convertEnergy = (
	src: IIntegrationEnergy | null
): IPositiveActiveEnergy | null => {
	if (!src) return null;
	return {
		total: src.total,
		diff: src.diff,
		t1: src.t1,
		t2: src.t2,
		t3: src.t3,
		t4: src.t4,
		fixedAt: new Date(src.fixedAt),
	};
};

/**
 * Конвертирует IIntegrationPower → IPower.
 */
const convertPower = (src: IIntegrationPower | null): IPower | null => {
	if (!src) return null;
	return {
		activePower: src.activePower ?? 0,
		reactivePower: src.reactivePower ?? 0,
		fullPower: src.fullPower ?? 0,
		coefficient: src.coefficient ?? 0,
		frequency: src.frequency ?? 0,
		diff: src.diff,
		fixedAt: new Date(src.fixedAt),
	};
};

/**
 * Конвертирует один элемент integration data → IElectricReadout-совместимый объект.
 */
const convertItem = (item: IIntegrationReadoutItem): IElectricReadout => {
	return {
		id: item.id,
		type: item.activeEnergy?.type ?? 'DAILY',
		demand: null,
		deviceId: String(item.serial),
		deviceName: String(item.serial),
		fixedAt: new Date(item.fixedAt),
		positiveActiveEnergy: convertEnergy(
			item.activeEnergy
		) as IPositiveActiveEnergy,
		positiveReactiveEnergy: convertEnergy(
			item.reactiveEnergy
		) as IPositiveActiveEnergy,
		reverseActiveEnergy: convertEnergy(item.negativeActiveEnergy) as any,
		reverseReactiveEnergy: convertEnergy(item.negativeReactiveEnergy) as any,
		power: convertPower(item.power) as IPower,
		amperage: item.amperage ?? { phaseA: 0, phaseB: 0, phaseC: 0, diff: 0, fixedAt: new Date(item.fixedAt) },
		voltage: item.voltage ?? { phaseA: 0, phaseB: 0, phaseC: 0, diff: 0, fixedAt: new Date(item.fixedAt) },
		event: {
			coverCount: 0,
			powerOffCount: 0,
			powerOnCount: 0,
			relay: false,
			fixedAt: new Date(item.fixedAt),
		},
		coeffA: 0,
		coeffB: 0,
		coeffC: 0,
	};
};

/**
 * Конвертирует полный ответ интеграции в формат BaseQueryResponse,
 * совместимый с useInfiniteQuery readout-data (одна страница).
 */
export const convertIntegrationToReadoutPage = (
	response: IIntegrationResponse
): BaseQueryResponse<IElectricReadout> => {
	const data = response.data.map(convertItem);

	return {
		data,
		elementsSize: data.length,
		hasNext: false,
		page: 0,
		size: data.length,
		totalElementsOnPage: data.length,
		totalElements: data.length,
		totalPage: 1,
		numberOfElements: data.length,
		hasPrimaryEnergy: false,
	};
};
