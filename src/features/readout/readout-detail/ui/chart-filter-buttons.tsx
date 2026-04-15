import { Carousel } from '@mantine/carousel';
import { Button, Grid } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { useQueryState } from 'nuqs';
import { match } from 'ts-pattern';

import { useParams } from 'next/navigation';

import { TMeterType, TReactFC } from '@/shared';

import { useParamOptions } from '../lib/use-param-options';

interface IChartFilterButtonsProps {
	defaultButtonFilterValue: string;
	hasPrimaryEnergy?: boolean;
}

export const ChartFilterButtons: TReactFC<IChartFilterButtonsProps> = ({
	defaultButtonFilterValue,
	hasPrimaryEnergy,
}) => {
	const buttonOptions = useParamOptions(hasPrimaryEnergy);

	const { meterType } = useParams() as { meterType: TMeterType };

	const [chartSegmentValue, setChartSegmentValue] = useQueryState(
		'chartParamFilter',
		{
			defaultValue: match(meterType)
				.with('electric', () => defaultButtonFilterValue)
				.with('warm', () => defaultButtonFilterValue)
				.with('water', () => defaultButtonFilterValue)
				.with('gas', () => defaultButtonFilterValue)
				.otherwise(() => defaultButtonFilterValue),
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
