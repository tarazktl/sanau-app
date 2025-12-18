'use client';

import classes from './MonitoringSmartTable.module.css';

import { Box, Group, SegmentedControl, Text, Tooltip } from '@mantine/core';
import dayjs from 'dayjs';

import { useEffect, useMemo, useRef, useState } from 'react';

// ===== Типы (подстрой под свои) =====
type MeterCell = {
	date: string;
	qtyOfCorrectData: number;
	qtyOfInvalidData: number;
	qtyOfUnreadData: number;
};

type DayItem = {
	date: string; // YYYY-MM-DD (или ISO)
	meterData: MeterCell[]; // массив “точек” (у тебя это дни/пакеты)
};

type MonitoringRow = {
	serialNumber: string;
	name: string;
	data: DayItem[];
};

type MonitoringList = {
	range?: { from: string; to: string };
	// “таймлайн” — эталонный список дней (обычно берёшь data.data)
	timeline: DayItem[];
	// строки
	rows: MonitoringRow[];
};

// ===== Константы лэйаута =====
const COL_SERIAL_W = 130;
const COL_NAME_W = 150;

const CELL_W = 32; // ширина одной “кнопки дня”
const CELL_GAP = 4;
const MONTH_INNER_PADDING = 16; // чтобы месяц не прилипал к краям

function clamp(n: number, min: number, max: number) {
	return Math.max(min, Math.min(max, n));
}

function getBgColor(qtyOfCorrectData: number, qtyOfInvalidData: number) {
	const sum = qtyOfCorrectData + qtyOfInvalidData;
	if (sum === 0 || qtyOfCorrectData === 0) return 'var(--mantine-color-red-7)';
	const percent = (100 * qtyOfCorrectData) / sum;

	if (percent >= 60) return 'var(--mantine-color-green-7)';
	if (percent >= 40) return 'var(--mantine-color-yellow-7)';
	if (percent >= 20) return 'var(--mantine-color-orange-7)';
	return 'var(--mantine-color-red-7)';
}

function formatMonthLabel(monthKey: string) {
	// monthKey: 'YYYY-MM'
	const d = dayjs(monthKey + '-01');
	return d.format('MMMM YYYY'); // можно 'MMM YYYY'
}

function buildMonthsModel(timeline: DayItem[]) {
	// timeline items — это “месячные колонки” (как у тебя сейчас: один dayItem = месяц, внутри meterData = дни)
	// Если у тебя timeline = месяцы (как на скринах) — всё ок.
	// monthKey возьмём из dayItem.date, ожидаем 'YYYY-MM' или 'YYYY-MM-DD'
	return timeline.map((m, idx) => {
		const monthKey = dayjs(m.date).format('YYYY-MM');
		const daysCount = m.meterData.length;

		// ширина месяца = дни * (CELL_W + GAP) - GAP + padding
		const natural = Math.max(0, daysCount * (CELL_W + CELL_GAP) - CELL_GAP);
		const width = natural + MONTH_INNER_PADDING * 2;

		return {
			idx,
			monthKey,
			label: formatMonthLabel(monthKey),
			daysCount,
			width,
		};
	});
}

function calcMonthOffsets(months: { width: number }[]) {
	let acc = 0;
	return months.map((m) => {
		const start = acc;
		acc += m.width;
		return { start, end: acc };
	});
}

export function MonitoringSmartTable({ data }: { data: MonitoringList }) {
	const scrollRef = useRef<HTMLDivElement | null>(null);

	const months = useMemo(
		() => buildMonthsModel(data.timeline),
		[data.timeline]
	);
	const monthRanges = useMemo(() => calcMonthOffsets(months), [months]);

	const [activeMonthKey, setActiveMonthKey] = useState(
		months[0]?.monthKey ?? ''
	);

	// total width of timeline area (all months)
	const timelineTotalWidth = useMemo(
		() => months.reduce((s, m) => s + m.width, 0),
		[months]
	);

	// ===== helpers: active month by scrollLeft =====
	const computeActiveMonth = () => {
		const el = scrollRef.current;
		if (!el) return;

		const x = el.scrollLeft + el.clientWidth / 2; // центр viewport
		const idx = monthRanges.findIndex((r) => x >= r.start && x < r.end);
		const safeIdx =
			idx === -1
				? clamp(Math.floor(el.scrollLeft / 1), 0, months.length - 1)
				: idx;

		const key = months[safeIdx]?.monthKey;
		if (key && key !== activeMonthKey) setActiveMonthKey(key);
	};

	useEffect(() => {
		computeActiveMonth();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [monthRanges.length, months.length]);

	// слушаем scroll
	useEffect(() => {
		const el = scrollRef.current;
		if (!el) return;

		let raf = 0;
		const onScroll = () => {
			cancelAnimationFrame(raf);
			raf = requestAnimationFrame(computeActiveMonth);
		};

		el.addEventListener('scroll', onScroll, { passive: true });
		return () => {
			cancelAnimationFrame(raf);
			el.removeEventListener('scroll', onScroll);
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [monthRanges, months, activeMonthKey]);

	// scroll to month
	const scrollToMonth = (monthKey: string) => {
		const el = scrollRef.current;
		if (!el) return;

		const idx = months.findIndex((m) => m.monthKey === monthKey);
		if (idx < 0) return;

		const left = monthRanges[idx]?.start ?? 0;
		el.scrollTo({ left, behavior: 'smooth' });
	};

	// ===== render helpers =====
	const renderTimelineHeaderMonths = () => {
		return months.map((m) => (
			<th
				key={m.monthKey}
				className={classes.monthTh}
				style={{ width: m.width }}
			>
				<Text fw={600} ta="center">
					Показания за {m.label}
				</Text>
			</th>
		));
	};

	const renderTimelineHeaderDays = () => {
		return data.timeline.map((monthItem) => {
			const monthKey = dayjs(monthItem.date).format('YYYY-MM');
			return (
				<th key={monthKey} className={classes.daysTh}>
					<div
						className={classes.daysRow}
						style={{ paddingInline: MONTH_INNER_PADDING }}
					>
						{monthItem.meterData.map((d) => (
							<div key={d.date} className={classes.dayChipHead}>
								{dayjs(d.date).format('DD')}
							</div>
						))}
					</div>
				</th>
			);
		});
	};

	const renderMonthCells = (row: MonitoringRow) => {
		// для каждой месячной колонки ищем row.data по месяцу
		return data.timeline.map((monthItem) => {
			const monthKey = dayjs(monthItem.date).format('YYYY-MM');
			const foundMonth = row.data.find(
				(x) => dayjs(x.date).format('YYYY-MM') === monthKey
			);

			// если у строки нет этого месяца — рисуем пустые дни, но ширину держим
			const days = foundMonth?.meterData ?? [];

			return (
				<td key={monthKey} className={classes.monthTd}>
					<div
						className={classes.daysRow}
						style={{ paddingInline: MONTH_INNER_PADDING }}
					>
						{monthItem.meterData.map((dayTemplate) => {
							// пытаемся найти именно этот день (по date) в days
							const cell = days.find(
								(x) =>
									dayjs(x.date).format('YYYY-MM-DD') ===
									dayjs(dayTemplate.date).format('YYYY-MM-DD')
							);

							if (!cell) {
								// нет данных — показываем “DD” красным как “нет данных”
								return (
									<div
										key={dayTemplate.date}
										className={classes.dayChip}
										style={{ background: 'var(--mantine-color-red-7)' }}
										title={dayjs(dayTemplate.date).format('YYYY-MM-DD')}
									>
										{dayjs(dayTemplate.date).format('DD')}
									</div>
								);
							}

							const bg = getBgColor(
								cell.qtyOfCorrectData,
								cell.qtyOfInvalidData
							);

							return (
								<Tooltip
									key={cell.date}
									withArrow
									position="bottom"
									color="blue"
									label={
										<Box>
											<Text fw={600} ta="center">
												{cell.date}
											</Text>
											<Box mt={6}>
												<Group justify="space-between" gap="xs">
													<Text size="sm">Корректные</Text>
													<Text size="sm" fw={600}>
														{cell.qtyOfCorrectData}
													</Text>
												</Group>
												<Group justify="space-between" gap="xs">
													<Text size="sm">Некорректные</Text>
													<Text size="sm" fw={600}>
														{cell.qtyOfInvalidData}
													</Text>
												</Group>
												<Group justify="space-between" gap="xs">
													<Text size="sm">Не считалось</Text>
													<Text size="sm" fw={600}>
														{cell.qtyOfUnreadData}
													</Text>
												</Group>
											</Box>
										</Box>
									}
								>
									<div className={classes.dayChip} style={{ background: bg }}>
										{dayjs(cell.date).format('DD')}
									</div>
								</Tooltip>
							);
						})}
					</div>
				</td>
			);
		});
	};

	// ===== Segmented data =====
	const segmentedData = months.map((m) => ({
		value: m.monthKey,
		label: m.label,
	}));

	return (
		<div className={classes.root}>
			{/* Навигация по месяцам */}
			<div className={classes.toolbar}>
				<SegmentedControl
					value={activeMonthKey}
					onChange={(v) => {
						setActiveMonthKey(v);
						scrollToMonth(v);
					}}
					data={segmentedData}
				/>
			</div>

			{/* Контейнер скролла */}
			<div ref={scrollRef} className={classes.scrollWrap}>
				{/* Липкая плашка текущего месяца (внутри скролла) */}
				<div className={classes.activeMonthBadge}>
					<Text fw={700}>{formatMonthLabel(activeMonthKey)}</Text>
				</div>

				<table
					className={classes.table}
					style={{ minWidth: COL_SERIAL_W + COL_NAME_W + timelineTotalWidth }}
				>
					<thead className={classes.thead}>
						{/* Row 1: months */}
						<tr>
							<th
								className={`${classes.stickyHead} ${classes.stickyCol1}`}
								style={{ width: COL_SERIAL_W }}
							>
								Серийный №
							</th>
							<th
								className={`${classes.stickyHead} ${classes.stickyCol2}`}
								style={{ width: COL_NAME_W }}
							>
								Наименование ПУ
							</th>

							{renderTimelineHeaderMonths()}
						</tr>

						{/* Row 2: days */}
						<tr>
							<th className={`${classes.stickyHead} ${classes.stickyCol1}`} />
							<th className={`${classes.stickyHead} ${classes.stickyCol2}`} />
							{renderTimelineHeaderDays()}
						</tr>
					</thead>

					<tbody>
						{data.rows.map((row) => (
							<tr key={`${row.serialNumber}-${row.name}`}>
								<td
									className={`${classes.stickyCell} ${classes.stickyCol1}`}
									style={{ width: COL_SERIAL_W }}
								>
									{row.serialNumber}
								</td>
								<td
									className={`${classes.stickyCell} ${classes.stickyCol2}`}
									style={{ width: COL_NAME_W }}
								>
									{row.name}
								</td>

								{renderMonthCells(row)}
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
}
