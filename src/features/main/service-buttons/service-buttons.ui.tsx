'use client';

import { Carousel } from '@mantine/carousel';
import { Grid } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { useQuery } from '@tanstack/react-query';

import { getServiceStatus } from '@/entities/service/api/service-api';

import { TReactFC } from '@/shared';

import { ServiceButton } from './ui/service-button';

export const ServiceButtons: TReactFC = () => {
	const { data, isLoading } = useQuery({
		queryKey: ['service-status'],
		queryFn: getServiceStatus,
	});

	const isMobile = useMediaQuery('(max-width: 48em)');

	if (isMobile) {
		return (
			<Carousel
				withIndicators={false}
				withControls={false}
				height={'auto'}
				slideSize="33.333333%"
				slideGap="md"
				emblaOptions={{ loop: true, align: 'start', slidesToScroll: 3 }}
			>
				{data &&
					data?.map((service) => (
						<Carousel.Slide key={service.id + service.name}>
							<ServiceButton service={service} />
						</Carousel.Slide>
					))}
			</Carousel>
		);
	}

	return (
		<Grid columns={15}>
			{data?.map((service) => (
				<Grid.Col
					key={service.id + service.name}
					span={{
						base: 12,
						sm: 6,
						md: 6,
						lg: 3,
						xl: 3,
					}}
				>
					<ServiceButton service={service} />
				</Grid.Col>
			))}
		</Grid>
	);
};
