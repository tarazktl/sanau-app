import { useQueryState } from 'nuqs';
import { match } from 'ts-pattern';

import { useParams } from 'next/navigation';

import {
	ElectricParamType,
	GasParamType,
	IElectricReadout,
	IGasReadout,
	IWarmReadout,
	IWaterReadout,
	WarmParamType,
	WaterParamType,
} from '@/entities/readout/types';

import { TMeterType, formatDateWithTime } from '@/shared';

import {
	electricChartOptions,
	electricSeriesColorsOptions,
	electricSeriesNameOptions,
	gasChartOptions,
	gasSeriesColorsOptions,
	gasSeriesNameOptions,
	warmChartOptions,
	warmSeriesColorsOptions,
	warmSeriesNameOptions,
	waterChartOptions,
	waterSeriesColorsOptions,
	waterSeriesNameOptions,
} from './chart-options-data';

export const useChartData = (
	readoutData:
		| IElectricReadout[]
		| IWarmReadout[]
		| IWaterReadout[]
		| IGasReadout[]
) => {
	const { meterType } = useParams() as { meterType: TMeterType };

	const [chartParamFilter, setChartSegmentValue] = useQueryState(
		'chartParamFilter',
		{
			defaultValue: match(meterType)
				.with('electric', () => 'positiveActiveEnergy')
				.with('warm', () => 'energy')
				.with('water', () => 'consumption')
				.with('gas', () => 'usegascount')
				.otherwise(() => 'positiveActiveEnergy'),
		}
	);

	const extractNumberFromObject = (value: any): number => {
		if (typeof value === 'object') {
			// Пример: если объект содержит поле 'diff', которое нужно использовать
			return value.diff ? Number(value.diff) : 0;
		}
		return 0;
	};

	const getElectricData = (item: IElectricReadout) => {
		const electricOptions =
			electricChartOptions[chartParamFilter as ElectricParamType];

		const valueKeys = Object.keys(
			electricOptions
		) as (keyof IElectricReadout)[];

		return {
			...valueKeys.reduce(
				(acc, key) => {
					if (item[chartParamFilter as ElectricParamType] === null) {
						return acc;
					}

					const value: number =
						//@ts-ignore
						item[chartParamFilter as ElectricParamType][electricOptions[key]] ??
						0;

					// Проверка на тип и извлечение нужных данных
					if (typeof value === 'number') {
						acc[key] = value;
					} else if (typeof value === 'string') {
						acc[key] = parseFloat(value) || 0;
					} else if (typeof value === 'object' && value !== null) {
						// Если это объект (например, IAmperage), то извлечь нужные поля
						acc[key] = extractNumberFromObject(value); // логика для извлечения данных
					} else {
						acc[key] = 0; // По умолчанию, если не число или объект
					}

					return acc;
				},
				{} as Record<string, number>
			),
			date: formatDateWithTime(item.fixedAt),
		};
	};

	const getWarmData = (item: IWarmReadout) => {
		const warmOptions = warmChartOptions[chartParamFilter as WarmParamType];

		const valueKeys = Object.keys(warmOptions) as (keyof IElectricReadout)[];

		return {
			...valueKeys.reduce(
				(acc, key) => {
					if (item[chartParamFilter as WarmParamType] === null) {
						return acc;
					}

					const value: number =
						//@ts-ignore
						item[chartParamFilter as WarmParamType][warmOptions[key]] ?? 0;

					// Проверка на тип и извлечение нужных данных
					if (typeof value === 'number') {
						acc[key] = value;
					} else if (typeof value === 'string') {
						acc[key] = parseFloat(value) || 0;
					} else if (typeof value === 'object' && value !== null) {
						// Если это объект (например, IAmperage), то извлечь нужные поля
						acc[key] = extractNumberFromObject(value); // логика для извлечения данных
					} else {
						acc[key] = 0; // По умолчанию, если не число или объект
					}

					return acc;
				},
				{} as Record<string, number>
			),
			date: formatDateWithTime(item.fixedAt),
		};
	};

	const getGasData = (item: IGasReadout) => {
		const key = gasChartOptions[chartParamFilter as GasParamType]; // 'usegascount' | 'diff'

		const raw = item[key];

		const value =
			typeof raw === 'number'
				? raw
				: typeof raw === 'string'
					? Number(raw) || 0
					: 0;

		return {
			value,
			date: formatDateWithTime(item.fixedAt),
		};
	};

	const generateDynamicSeries = (chartParamFilter: ElectricParamType) => {
		return Object.keys(electricChartOptions[chartParamFilter]).map((key) => ({
			name: key,
			label: electricSeriesNameOptions[key],
			color: electricSeriesColorsOptions[key],
		}));
	};

	const generateDynamicWaterSeries = (chartParamFilter: WaterParamType) => {
		return [
			{
				name: 'value',
				label: waterSeriesNameOptions[chartParamFilter],
				color: waterSeriesColorsOptions[chartParamFilter],
			},
		];
	};

	const generateDynamicWarmSeries = (chartParamFilter: WarmParamType) => {
		return Object.keys(warmChartOptions[chartParamFilter]).map((key) => ({
			name: key,
			label: warmSeriesNameOptions[key],
			color: warmSeriesColorsOptions[key],
		}));
	};

	const generateDynamicGasSeries = (filter: GasParamType) => {
		return [
			{
				name: 'value',
				label: gasSeriesNameOptions[filter],
				color: gasSeriesColorsOptions[filter],
			},
		];
	};

	if (!readoutData) {
		return {
			data: [],
			series: [],
		};
	}

	console.log('readoutData', readoutData);
	console.log('meterType', meterType);
	console.log('chartParamFilter', chartParamFilter);

	switch (meterType) {
		case 'electric':
			const electricSeries = generateDynamicSeries(
				chartParamFilter as ElectricParamType
			);

			const electricData = (readoutData as IElectricReadout[]).map((item) =>
				getElectricData(item)
			);

			return {
				data: electricData,
				series: electricSeries,
			};
		case 'warm':
			const warmSeries = generateDynamicWarmSeries(
				chartParamFilter as WarmParamType
			);
			const warmData = (readoutData as IWarmReadout[]).map((item) =>
				getWarmData(item)
			);
			return {
				data: warmData,
				series: warmSeries,
			};
		case 'water':
			const waterSeries = generateDynamicWaterSeries(
				chartParamFilter as WaterParamType
			);
			const waterData = (readoutData as IWaterReadout[]).map((item) => ({
				value: item[waterChartOptions[chartParamFilter as WaterParamType]],
				date: formatDateWithTime(item.fixedAt),
			}));
			return {
				data: waterData,
				series: waterSeries,
			};
		case 'gas': {
			const gasSeries = generateDynamicGasSeries(
				chartParamFilter as GasParamType
			);
			const gasData = (readoutData as IGasReadout[]).map(getGasData);

			return {
				data: gasData,
				series: gasSeries,
			};
		}
		default:
			return {
				data: [],
				series: [],
			};
	}
};
