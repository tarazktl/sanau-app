import { Center, Group, Loader, Paper, Text } from '@mantine/core';
import { parseAsBoolean, useQueryState } from 'nuqs';
import { useEffect } from 'react';
import { match } from 'ts-pattern';

import {
	IElectricReadout,
	IGasReadout,
	IWarmReadout,
	IWaterReadout,
} from '@/entities/readout/types';

import { DEVICE_TYPE, TReactFC } from '@/shared';

import { BarChart } from './bar-chart';
import { ChartChangeSegment } from './chart-change-segment';
import { ChartFilterButtons } from './chart-filter-buttons';
import { SanauLineChart } from './line-chart';
import { VectorChart } from './vector-chart';
import { VectorChartDetail } from './vector-chart-detail';

interface IChartProps {
	readoutData:
		| IElectricReadout[]
		| IWarmReadout[]
		| IWaterReadout[]
		| IGasReadout[];
	isLoading: boolean;
	defaultButtonFilterValue: string;
	hasPrimaryEnergy?: boolean;
}

export const Chart: TReactFC<IChartProps> = ({ readoutData, isLoading, defaultButtonFilterValue, hasPrimaryEnergy }) => {
	const [chartSegmentValue, setChartSegmentValue] = useQueryState(
		'chartSegmentValue',
		{
			defaultValue: 'barChart',
		}
	);

	const [activeSelectedMeterId] = useQueryState('activeSelectedMeterId', {
		defaultValue: '',
	});

	const [deviceType] = useQueryState(DEVICE_TYPE, {
		defaultValue: '',
	});

	// Векторная диаграмма доступна только когда выбран конкретный счётчик
	const isVectorChartAvailable =
		!!activeSelectedMeterId && deviceType !== 'all' && !!deviceType;

	// Автоматически переключаемся на barChart, если векторная диаграмма недоступна
	useEffect(() => {
		if (chartSegmentValue === 'vectorChart' && !isVectorChartAvailable) {
			setChartSegmentValue('barChart');
		}
	}, [chartSegmentValue, isVectorChartAvailable, setChartSegmentValue]);

	return (
		<Paper p="md" mb="md">
			{match(isLoading)
				.with(true, () => (
					<Center
						h={300}
						style={{
							display: 'flex',
							justifyContent: 'center',
							alignItems: 'center',
						}}
					>
						<Loader />
					</Center>
				))
				.otherwise(() => (
					<>
						<Group
							justify="space-between"
							mb="md"
							style={{
								overflow: 'hidden',
							}}
						>
							<ChartChangeSegment />
							<ChartFilterButtons defaultButtonFilterValue={defaultButtonFilterValue} hasPrimaryEnergy={hasPrimaryEnergy} />
						</Group>

						{chartSegmentValue === 'barChart' && (
							<BarChart readoutData={readoutData} />
						)}
						{chartSegmentValue === 'lineChart' && (
							<SanauLineChart readoutData={readoutData} />
						)}
						{chartSegmentValue === 'vectorChart' &&
							(isVectorChartAvailable ? (
								<VectorChartDetail meterId={activeSelectedMeterId} />
							) : (
								<Center h={300}>
									<Text c="dimmed">
										Векторная диаграмма доступна только при выборе конкретного
										прибора учета
									</Text>
								</Center>
							))}
					</>
				))}
		</Paper>
	);
};
