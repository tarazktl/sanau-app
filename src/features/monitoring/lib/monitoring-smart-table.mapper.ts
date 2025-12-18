import dayjs from 'dayjs';

// ===== твой тип с бэка =====
export type MonitoringList = {
	meterId: string;
	name: string;
	serialNumber: null | string;
	type: string;
	data: {
		date: string;
		meterData: {
			date: string;
			parentDate: string;
			qtyOfCorrectData: number;
			qtyOfInvalidData: number;
			qtyOfUnreadData: number;
			time: string;
			indicationDayPercentageInfo: {
				date: string;
				info: string;
				time: string;
			};
		}[];
	}[];
};

// ===== типы для твоего MonitoringSmartTable (как в компоненте) =====
type MeterCell = {
	date: string;
	qtyOfCorrectData: number;
	qtyOfInvalidData: number;
	qtyOfUnreadData: number;
};

type DayItem = {
	date: string; // месяц (YYYY-MM-01) для группировки
	meterData: MeterCell[]; // дни (YYYY-MM-DD)
};

type MonitoringRow = {
	serialNumber: string;
	name: string;
	data: DayItem[];
};

export type SmartMonitoringModel = {
	timeline: DayItem[];
	rows: MonitoringRow[];
};

const toYMD = (d: string) => dayjs(d).format('YYYY-MM-DD');
const toMonthKey = (d: string) => dayjs(d).format('YYYY-MM');
const monthStart = (monthKey: string) => `${monthKey}-01`;

// сортировка дней как на твоих скринах (с конца месяца → к началу)
const sortDesc = (a: string, b: string) => (a < b ? 1 : a > b ? -1 : 0);
const sortAsc = (a: string, b: string) => (a > b ? 1 : a < b ? -1 : 0);

/**
 * Маппер:
 * - rows: нормализуем каждую строку в месяцы -> дни
 * - timeline: объединяем дни по месяцам по всем строкам (шаблон шапки)
 */
export function mapBackendToSmartModel(
	items: MonitoringList[],
	opts?: { daysOrder?: 'asc' | 'desc' }
): SmartMonitoringModel {
	const daysOrder = opts?.daysOrder ?? 'desc';
	const daySort = daysOrder === 'desc' ? sortDesc : sortAsc;

	// ---- 1) rows ----
	const rows: MonitoringRow[] = items.map((it) => {
		// monthKey -> dayYMD -> cell
		const monthMap = new Map<string, Map<string, MeterCell>>();

		it.data?.forEach((monthBlock) => {
			monthBlock.meterData?.forEach((m) => {
				const day = toYMD(m.parentDate || m.date);
				const monthKey = toMonthKey(day);

				if (!monthMap.has(monthKey)) monthMap.set(monthKey, new Map());
				monthMap.get(monthKey)!.set(day, {
					date: day,
					qtyOfCorrectData: m.qtyOfCorrectData,
					qtyOfInvalidData: m.qtyOfInvalidData,
					qtyOfUnreadData: m.qtyOfUnreadData,
				});
			});
		});

		const data: DayItem[] = Array.from(monthMap.entries())
			.sort(([a], [b]) => (a > b ? 1 : -1)) // месяцы по возрастанию
			.map(([monthKey, dayMap]) => {
				const meterData = Array.from(dayMap.values()).sort((a, b) =>
					daySort(a.date, b.date)
				);

				return { date: monthStart(monthKey), meterData };
			});

		return {
			serialNumber: it.serialNumber ?? '—',
			name: it.name,
			data,
		};
	});

	// ---- 2) timeline (шапка): собрать все уникальные дни по месяцам ----
	const timelineMonthToDays = new Map<string, Set<string>>();

	rows.forEach((r) => {
		r.data.forEach((month) => {
			const mk = toMonthKey(month.date);
			if (!timelineMonthToDays.has(mk)) timelineMonthToDays.set(mk, new Set());
			const set = timelineMonthToDays.get(mk)!;
			month.meterData.forEach((d) => set.add(toYMD(d.date)));
		});
	});

	const timeline: DayItem[] = Array.from(timelineMonthToDays.entries())
		.sort(([a], [b]) => (a > b ? 1 : -1))
		.map(([monthKey, daysSet]) => {
			const days = Array.from(daysSet).sort(daySort);
			return {
				date: monthStart(monthKey),
				meterData: days.map((day) => ({
					date: day,
					qtyOfCorrectData: 0,
					qtyOfInvalidData: 0,
					qtyOfUnreadData: 0,
				})),
			};
		});

	return { timeline, rows };
}
