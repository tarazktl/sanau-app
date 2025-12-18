import classes from './MonitoringTable.module.css';

import {
	Box,
	Center,
	Divider,
	Group,
	Stack,
	Text,
	Tooltip,
} from '@mantine/core';
import dayjs from 'dayjs';
import type { DataTableColumn } from 'mantine-datatable';

import { useMemo } from 'react';

import type { MonitoringList } from '@/entities/monitoring/types/monitoring-type';

function getBgColor(qtyOfCorrectData: number, qtyOfInvalidData: number) {
	const sum = qtyOfCorrectData + qtyOfInvalidData;
	if (sum === 0 || qtyOfCorrectData === 0) return 'var(--mantine-color-red-7)';

	const percent = (100 * qtyOfCorrectData) / sum;
	if (percent >= 60) return 'var(--mantine-color-green-7)';
	if (percent >= 40) return 'var(--mantine-color-yellow-7)';
	if (percent >= 20) return 'var(--mantine-color-orange-7)';
	return 'var(--mantine-color-red-7)';
}

const clamp = (n: number, min: number, max: number) =>
	Math.max(min, Math.min(max, n));

const BASE_COLS = {
	serial: 130,
	name: 150,
};

const LAYOUT = {
	// ширина одного "дня"
	cellW: 32,
	// служебная ширина (паддинги и т.п.)
	innerPadding: 28,
	// ограничения на ширину динамической колонки
	minDayCol: 220,
	maxDayCol: 1600,
};

type DayItem = MonitoringList['data'][number];

function computeDynamicWidths(days: DayItem[]) {
	// ✅ НЕ подгоняем под tableWidth, чтобы DataTable сам включал horizontal scroll
	return days.map((d) => {
		const natural = LAYOUT.innerPadding + d.meterData.length * LAYOUT.cellW;
		return clamp(natural, LAYOUT.minDayCol, LAYOUT.maxDayCol);
	});
}

export const useGetMonitoringColumns = (
	data: MonitoringList | undefined
): DataTableColumn<MonitoringList>[] => {
	return useMemo(() => {
		if (!data) return [];

		const baseColumns: DataTableColumn<MonitoringList>[] = [
			{
				accessor: 'serialNumber',
				title: 'Серийный №',
				width: BASE_COLS.serial,
				titleClassName: classes.sticky1Head,
				cellsClassName: classes.sticky1Cell,
			},
			{
				accessor: 'name',
				title: 'Наименование ПУ',
				width: BASE_COLS.name,
				titleClassName: classes.sticky2Head,
				cellsClassName: classes.sticky2Cell,
			},
		];

		if (!data.data?.length) return baseColumns;

		const widths = computeDynamicWidths(data.data);

		const dynamicColumns: DataTableColumn<MonitoringList>[] = data.data.map(
			(dayItem, idx) => {
				const colWidth = widths[idx];

				return {
					accessor: `date-${idx}`,
					width: colWidth,
					title: <>Показания за {dayItem.date}</>,
					textAlignment: 'center',

					render: (record) => {
						const found = record.data.find(
							(elem) => elem.date === dayItem.date
						);
						if (!found) return <Text c="dimmed">—</Text>;

						return (
							<Box pl="xs" style={{ cursor: 'pointer' }}>
								<Box
									style={{
										display: 'flex',
										alignItems: 'center',
										gap: 4,
										flexWrap: 'nowrap', // ✅ не переносить
										overflow: 'hidden', // ✅ без локального скролла
									}}
								>
									{found.meterData.map((e) => (
										<Tooltip
											key={e.date}
											withArrow
											position="bottom"
											color="blue"
											label={
												<Stack gap={1}>
													<Center>
														<Text>{e.date}</Text>
													</Center>
													<Divider />
													<Group justify="space-between">
														<Text>Корректные данные</Text>
														<Text>{e.qtyOfCorrectData}</Text>
													</Group>
													<Group justify="space-between">
														<Text>Некорректные данные</Text>
														<Text>{e.qtyOfInvalidData}</Text>
													</Group>
													<Group justify="space-between">
														<Text>Не считалось</Text>
														<Text>{e.qtyOfUnreadData}</Text>
													</Group>
												</Stack>
											}
										>
											<Text
												fw={500}
												size="xs"
												c="white"
												bg={getBgColor(e.qtyOfCorrectData, e.qtyOfInvalidData)}
												style={{
													width: LAYOUT.cellW,
													flex: '0 0 auto',
													borderRadius: 5,
													padding: 4,
													textAlign: 'center',
													userSelect: 'none',
												}}
											>
												{dayjs(e.date).format('DD')}
											</Text>
										</Tooltip>
									))}
								</Box>
							</Box>
						);
					},
				};
			}
		);

		return [...baseColumns, ...dynamicColumns];
	}, [data]);
};
