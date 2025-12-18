import dayjs from 'dayjs';

import type { MonitoringList } from '@/entities/monitoring/types/monitoring-type';

// твой тип

const toYMD = (d: string) => dayjs(d).format('YYYY-MM-DD');
const toMonthKey = (d: string) => dayjs(d).format('YYYY-MM');
const monthStart = (monthKey: string) => `${monthKey}-01`;

export type SmartMeterCell = {
	date: string; // YYYY-MM-DD
	qtyOfCorrectData: number;
	qtyOfInvalidData: number;
	qtyOfUnreadData: number;
};

export type SmartMonth = {
	date: string; // любой день месяца, например '2025-12-01'
	meterData: SmartMeterCell[]; // дни этого месяца
};

export type SmartRow = {
	meterId: string;
	serialNumber: string;
	name: string;
	data: SmartMonth[]; // месяцы -> дни
};

export type SmartTableModel = {
	timeline: SmartMonth[]; // общая шкала месяцев/дней
	rows: SmartRow[];
};

// backend meterData.date может быть с временем — норм, нормализуем
export function toSmartTableModel(items: MonitoringList[]): SmartTableModel {
	// 1) Сначала собираем “сырые” данные по строкам
	const rows: SmartRow[] = items.map((it) => {
		const monthMap = new Map<string, Map<string, SmartMeterCell>>();

		it.data.forEach((block) => {
			// block.date обычно как месяц/период, но мы не доверяем — берём месяц из meterData.parentDate/date
			block.meterData.forEach((m) => {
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

		const data: SmartMonth[] = Array.from(monthMap.entries())
			.sort(([a], [b]) => (a > b ? 1 : -1))
			.map(([monthKey, dayMap]) => {
				const meterData = Array.from(dayMap.values()).sort((a, b) =>
					a.date < b.date ? 1 : -1
				);
				// ↑ если ты хочешь как на скрине “с конца месяца к началу” — оставь desc
				// если надо по возрастанию — поменяй на (a.date > b.date ? 1 : -1)

				return {
					date: monthStart(monthKey),
					meterData,
				};
			});

		return {
			meterId: it.meterId,
			serialNumber: it.serialNumber ?? '—',
			name: it.name,
			data,
		};
	});

	// 2) Собираем общий timeline по всем строкам (месяц -> set дней)
	const timelineMonthToDays = new Map<string, Set<string>>();

	rows.forEach((r) => {
		r.data.forEach((month) => {
			const monthKey = toMonthKey(month.date);
			if (!timelineMonthToDays.has(monthKey))
				timelineMonthToDays.set(monthKey, new Set());
			const set = timelineMonthToDays.get(monthKey)!;
			month.meterData.forEach((d) => set.add(toYMD(d.date)));
		});
	});

	const timeline: SmartMonth[] = Array.from(timelineMonthToDays.entries())
		.sort(([a], [b]) => (a > b ? 1 : -1))
		.map(([monthKey, daysSet]) => {
			const days = Array.from(daysSet)
				.sort((a, b) => (a < b ? 1 : -1)) // desc как на скрине
				.map((day) => ({
					date: day,
					qtyOfCorrectData: 0,
					qtyOfInvalidData: 0,
					qtyOfUnreadData: 0,
				}));

			return { date: monthStart(monthKey), meterData: days };
		});

	return { timeline, rows };
}
