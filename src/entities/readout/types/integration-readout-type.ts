/** Энергия (activeEnergy / reactiveEnergy / negativeActiveEnergy / negativeReactiveEnergy) */
export interface IIntegrationEnergy {
	total: number;
	diff: number;
	t1: number;
	t2: number;
	t3: number;
	t4: number;
	type: string;
	totalGreaterOrLess: boolean;
	currentLessThanPrev: boolean;
	incorrectData: boolean;
	successfulRead: boolean;
	createdAt: string;
	syncAt: string;
	fixedAt: string;
}

/** Мощность из интеграции */
export interface IIntegrationPower {
	id: string;
	instantKw: number;
	diff: number;
	maxKw: number;
	activePower: number | null;
	reactivePower: number | null;
	fullPower: number | null;
	coefficient: number | null;
	frequency: number | null;
	type: string;
	incorrectData: boolean;
	successfulRead: boolean;
	maxKwFixedTime: string;
	createdAt: string;
	syncAt: string;
	fixedAt: string;
}

/** Элемент графика */
export interface IIntegrationGraphValue {
	fixedAt: string;
	value: number;
}

/** Элемент data[] из ответа интеграции */
export interface IIntegrationReadoutItem {
	activeEnergy: IIntegrationEnergy | null;
	reactiveEnergy: IIntegrationEnergy | null;
	negativeActiveEnergy: IIntegrationEnergy | null;
	negativeReactiveEnergy: IIntegrationEnergy | null;
	power: IIntegrationPower | null;
	amperage: any | null;
	voltage: any | null;
	serial: number;
	id: string;
	fixedAt: string;
}

/** Элемент graph[] из ответа интеграции */
export interface IIntegrationGraphItem {
	activeEnergy: IIntegrationGraphValue | null;
	reactiveEnergy: IIntegrationGraphValue | null;
	power: IIntegrationGraphValue | null;
	amperage: IIntegrationGraphValue | null;
	voltage: IIntegrationGraphValue | null;
	fixedAt: string;
	serial: number;
}

/** Полный ответ /readout/integration */
export interface IIntegrationResponse {
	data: IIntegrationReadoutItem[];
	graph: IIntegrationGraphItem[];
}
