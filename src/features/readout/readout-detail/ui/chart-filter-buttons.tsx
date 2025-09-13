import { Carousel } from '@mantine/carousel';
import { Button, Grid } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { useQueryState } from 'nuqs';
import { match } from 'ts-pattern';

import { useParams } from 'next/navigation';

import { TMeterType, TReactFC, useCreateQueryParam } from '@/shared';

import { useParamOptions } from '../lib/use-param-options';

interface IChartFilterButtonsProps {}

export const ChartFilterButtons: TReactFC<IChartFilterButtonsProps> = ({}) => {
	const buttonOptions = useParamOptions();

	const { meterType } = useParams() as { meterType: TMeterType };

	const [chartSegmentValue, setChartSegmentValue] = useQueryState(
		'chartParamFilter',
		{
			defaultValue: match(meterType)
				.with('electric', () => 'positiveActiveEnergy')
				.with('warm', () => 'energy')
				.with('water', () => 'consumption')
				.with('gas', () => 'volume')
				.otherwise(() => 'positiveActiveEnergy'),
		}
	);

	const isMobile = useMediaQuery('(max-width: 48em)');

	if (isMobile) {
		return (
			<Carousel
				withIndicators={false}
				withControls={false}
				height="auto"
				slideSize="33%" // 4 слайда в ширину
				slideGap="sm"
				emblaOptions={{ loop: true, align: 'start', slidesToScroll: 1 }}
			>
				{buttonOptions?.map((button) => (
					<Carousel.Slide key={button.value}>
						<Button
							fullWidth
							variant={
								chartSegmentValue === button.value ? 'filled' : 'outline'
							}
							onClick={() => setChartSegmentValue(button.value)}
						>
							{button.label}
						</Button>
					</Carousel.Slide>
				))}
			</Carousel>
		);
	}

	return (
		<Grid>
			{buttonOptions.map((button, index) => (
				<Grid.Col span="content" key={index}>
					<Button
						variant={chartSegmentValue === button.value ? 'filled' : 'outline'}
						key={button.value}
						onClick={() => setChartSegmentValue(button.value)}
					>
						{button.label}
					</Button>
				</Grid.Col>
			))}
		</Grid>
	);
};
