import { MonitoringList } from '@/entities/monitoring/types/monitoring-type';

// 1) То, что ожидает MonitoringTable после конвертации
export type TableDayCell = {
	date: string;
	qtyOfCorrectData: number;
	qtyOfInvalidData: number;
	qtyOfUnreadData: number;
};

export type TableDayItem = {
	date: string;
	meterData: TableDayCell[]; // в твоём коде это [dayData]
};

export type TableMeter = {
	meterId: string;
	serialNumber: string;
	name: string;
	type: string;
	data: TableDayItem[];
};

export type TableDateRange = {
	from: string;
	to: string;
};

export type ConvertResult = {
	meters: TableMeter[];
	dateRange: TableDateRange | null;
};

/**
 * Converts real API data to the format expected by MonitoringTable
 */
export const convertApiDataToTableFormat = (
	apiData: MonitoringList[] | undefined | null
): ConvertResult => {
	if (!apiData?.length) {
		return { meters: [], dateRange: null };
	}

	const meters: TableMeter[] = apiData.map((apiMeter) => {
		const flattenedData: TableDayItem[] = [];

		apiMeter.data?.forEach((monthGroup) => {
			monthGroup.meterData?.forEach((dayData) => {
				flattenedData.push({
					date: dayData.date,
					meterData: [dayData], // dayData должен совпадать по форме с TableDayCell
				});
			});
		});

		flattenedData.sort(
			(a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
		);

		return {
			meterId: apiMeter.meterId,
			serialNumber: apiMeter.serialNumber ?? '',
			name: apiMeter.name,
			type: apiMeter.type,
			data: flattenedData,
		};
	});

	let minDate: Date | null = null;
	let maxDate: Date | null = null;

	meters.forEach((meter) => {
		meter.data.forEach((day) => {
			const d = new Date(day.date);
			if (!minDate || d < minDate) minDate = d;
			if (!maxDate || d > maxDate) maxDate = d;
		});
	});

	return {
		meters,
		dateRange:
			minDate !== null && maxDate !== null
				? {
						from: (minDate as Date).toISOString(),
						to: (maxDate as Date).toISOString(),
					}
				: null,
	};
};
