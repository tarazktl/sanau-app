/** Энергия (positiveActiveEnergy / positiveReactiveEnergy / reverseActiveEnergy / reverseReactiveEnergy) */
export interface IIntegrationEnergy {
	id: string;
	t1: number | null;
	t2: number | null;
	t3: number | null;
	t4: number | null;
	total: number | null;
	diff: number | null;
}

/** Напряжение / Ток */
export interface IIntegrationPhase {
	id: string;
	phaseA: number | null;
	phaseB: number | null;
	phaseC: number | null;
	diff: number | null;
	zeroPhase?: number | null;
	type: string | null;
	incorrectData: boolean;
	successfulRead: boolean;
	createdAt: string | null;
	syncAt: string | null;
	fixedAt: string | null;
}

/** Мощность из интеграции */
export interface IIntegrationPower {
	id: string;
	instantKw: number | null;
	diff: number | null;
	maxKw: number | null;
	activePower: number | null;
	reactivePower: number | null;
	fullPower: number | null;
	coefficient: number | null;
	frequency: number | null;
	type: string | null;
	incorrectData: boolean;
	successfulRead: boolean;
	maxKwFixedTime: string | null;
	createdAt: string | null;
	syncAt: string | null;
	fixedAt: string | null;
}

/** Элемент data[] из ответа интеграции */
export interface IIntegrationReadoutItem {
	index: number;
	id: string;
	deviceId: string;
	positiveActiveEnergy: IIntegrationEnergy | null;
	positiveReactiveEnergy: IIntegrationEnergy | null;
	reverseActiveEnergy: IIntegrationEnergy | null;
	reverseReactiveEnergy: IIntegrationEnergy | null;
	power: IIntegrationPower | null;
	amperage: IIntegrationPhase | null;
	voltage: IIntegrationPhase | null;
	fixedAt: string;
	type: string;
	teploValues: any | null;
}

/** Полный ответ /readout/integration */
export interface IIntegrationResponse {
	page: number;
	size: number;
	hasNext: boolean;
	totalPage: number;
	totalElementsOnPage: number;
	elementsSize: number;
	hasPrimaryEnergy: boolean | null;
	data: IIntegrationReadoutItem[];
}
