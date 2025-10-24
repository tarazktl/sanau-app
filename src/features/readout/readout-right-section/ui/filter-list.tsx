'use client';

import { Grid, Stack } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';

import { useParams, usePathname } from 'next/navigation';

import { useMemo } from 'react';

import { paramSelectData } from '@/entities/readout/lib';
import {
	monitoringOptions,
	periodSelectData,
} from '@/entities/readout/lib/period-select-options';
import { DateFilter } from '@/entities/readout/ui/date-filter.ui';
import { SelectFilter } from '@/entities/readout/ui/select-filter.ui';

import { TMeterType, TReactFC } from '@/shared';

const now = () => new Date();
const monthAgo = (base = new Date()) => {
	const d = new Date(base);
	d.setMonth(d.getMonth() - 1);
	return d;
};

export const ReadoutFilterList: TReactFC = () => {
	const { meterType } = useParams();
	const isMonitoring = usePathname().includes('monitoring');

	const defaultFromISO = useMemo(() => monthAgo().toISOString(), []);
	const defaultToISO = useMemo(() => now().toISOString(), []);

	const periodOptions = useMemo(
		() =>
			isMonitoring
				? monitoringOptions
				: periodSelectData[meterType as TMeterType],
		[isMonitoring, meterType]
	);
	const paramOptions = useMemo(
		() => paramSelectData[meterType as TMeterType],
		[meterType]
	);

	const isMobile = useMediaQuery('(max-width: 48em)');

	if (isMobile) {
		return (
			<Stack gap="xs" mb="xs">
				<SelectFilter
					label="Группировать"
					queryKey="period"
					selectData={periodOptions as any}
					defaultValue={periodOptions[0].value}
				/>
				{!isMonitoring && (
					<SelectFilter
						label="Параметры"
						queryKey="param"
						selectData={paramOptions}
						defaultValue={paramOptions[0].value}
					/>
				)}
				<DateFilter
					label="Дата от"
					queryKey="dateFrom"
					defaultValue={defaultFromISO}
					//maxDate={now()} // не в будущее
				/>
				<DateFilter
					label="Дата до"
					queryKey="dateTo"
					defaultValue={defaultToISO}
					maxDate={now()}
				/>
			</Stack>
		);
	}

	return (
		<Grid>
			<Grid.Col span={3}>
				<SelectFilter
					label="Группировать"
					queryKey="period"
					selectData={periodOptions as any}
					defaultValue={periodOptions[0].value}
				/>
			</Grid.Col>

			{!isMonitoring && (
				<Grid.Col span={3}>
					<SelectFilter
						label="Параметры"
						queryKey="param"
						selectData={paramOptions}
						defaultValue={paramOptions[0].value}
					/>
				</Grid.Col>
			)}

			<Grid.Col span={3}>
				<DateFilter
					label="Дата от"
					queryKey="dateFrom"
					defaultValue={defaultFromISO}
					maxDate={now()} // не в будущее
				/>
			</Grid.Col>

			<Grid.Col span={3}>
				<DateFilter
					label="Дата до"
					queryKey="dateTo"
					defaultValue={defaultToISO}
					maxDate={now()}
				/>
			</Grid.Col>
		</Grid>
	);
};
