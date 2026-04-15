'use client';

import { Grid, Stack } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { useQueryState } from 'nuqs';

import { useParams, usePathname } from 'next/navigation';

import { useMemo } from 'react';

import { paramSelectData, primaryElectricParamOptions } from '@/entities/readout/lib';
import {
	defaultPeriodOptions,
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

export const ReadoutFilterList: TReactFC<{ hasPrimaryEnergy?: boolean }> = ({ hasPrimaryEnergy } = {}) => {
	const { meterType } = useParams<{ meterType: TMeterType }>();
	const pathname = usePathname();
	const isMonitoring = pathname.includes('monitoring');

	const [periodType] = useQueryState('period', { defaultValue: 'DAILY' });
	const disabledDates = periodType === 'CURRENT';

	// ✅ Хуки не условные: просто вычисляем значение на основе флага
	const defaultFromISO = useMemo(
		() => (disabledDates ? null : monthAgo().toISOString()),
		[disabledDates]
	);
	const defaultToISO = useMemo(
		() => (disabledDates ? null : now().toISOString()),
		[disabledDates]
	);

	// ✅ Безопасно берём опции по типу счётчика, с фолбэком
	const periodOptions = useMemo(() => {
		const base = isMonitoring
			? monitoringOptions
			: (periodSelectData[meterType as TMeterType] ?? defaultPeriodOptions);
		return Array.isArray(base) ? base : defaultPeriodOptions;
	}, [isMonitoring, meterType]);

	// Для defaultValue безопасно возьмём первый элемент (может не быть)
	const periodDefaultValue = periodOptions[0]?.value;

	const paramOptions = useMemo(() => {
		const base = paramSelectData[meterType as TMeterType] ?? [];
		const options = Array.isArray(base) ? base : [];
		if (hasPrimaryEnergy && meterType === 'electric') {
			return [...options, ...primaryElectricParamOptions];
		}
		return options;
	}, [meterType, hasPrimaryEnergy]);

	const isMobile = useMediaQuery('(max-width: 48em)');

	if (isMobile) {
		return (
			<Stack gap="xs" mb="xs">
				<SelectFilter
					label="Группировать"
					queryKey="period"
					selectData={periodOptions as any}
					defaultValue={periodDefaultValue}
				/>

				{!isMonitoring && paramOptions.length > 0 && (
					<SelectFilter
						label="Параметры"
						queryKey="param"
						selectData={paramOptions}
						defaultValue={paramOptions[0]?.value}
					/>
				)}

				<DateFilter
					label="Дата от"
					queryKey="dateFrom"
					defaultValue={defaultFromISO}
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
					defaultValue={periodDefaultValue}
				/>
			</Grid.Col>

			{!isMonitoring && paramOptions.length > 0 && (
				<Grid.Col span={3}>
					<SelectFilter
						label="Параметры"
						queryKey="param"
						selectData={paramOptions}
						defaultValue={paramOptions[0]?.value}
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
