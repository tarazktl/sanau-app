import { BarChart as MantineBarChart } from '@mantine/charts';
import { IconChartDots } from '@tabler/icons-react';

import {
	IElectricReadout,
	IGasReadout,
	IWarmReadout,
	IWaterReadout,
} from '@/entities/readout/types';

import { EmptyPage, ICON_SIZE_LG, TReactFC } from '@/shared';

import { useChartData } from '../lib/use-chart-data';

interface IBarChartProps {
	readoutData:
		| IElectricReadout[]
		| IWarmReadout[]
		| IWaterReadout[]
		| IGasReadout[];
}

export const BarChart: TReactFC<IBarChartProps> = ({ readoutData }) => {
	const { data, series } = useChartData(readoutData);

	console.log('data', data);
	console.log('series', series);

	if (!data || data.length === 0) {
		return (
			<EmptyPage
				icon={<IconChartDots size={ICON_SIZE_LG} />}
				title="Нет данных"
				description="Данных для отображения графика нет"
				height={300}
			/>
		);
	}

	return (
		<MantineBarChart
			h={300}
			maxBarWidth={30}
			data={data}
			dataKey="date"
			series={series}
			tickLine="y"
			withLegend
			minBarSize={3}
			// withBarValueLabel
			xAxisProps={{ padding: { left: 0, right: 10 } }}
		/>
	);
};
