'use client';

import { Carousel } from '@mantine/carousel';
import { Box, Grid, Group, Text, Title } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { useQuery } from '@tanstack/react-query';
import { IconSettings } from '@tabler/icons-react';
import { motion } from 'framer-motion';

import { getServiceStatus } from '@/entities/service/api/service-api';

import { TReactFC } from '@/shared';

import { ServiceButton } from './ui/service-button';

export const ServiceButtons: TReactFC = () => {
	const { data } = useQuery({
		queryKey: ['service-status'],
		queryFn: getServiceStatus,
	});

	const isMobile = useMediaQuery('(max-width: 48em)');

	if (isMobile) {
		return (
			<Box>
				<Carousel
					withIndicators={false}
					withControls={false}
					height={'auto'}
					slideSize="33.333333%"
					slideGap="md"
					emblaOptions={{ loop: true, align: 'start', slidesToScroll: 3 }}
				>
					{data &&
						data?.map((service, index) => (
							<Carousel.Slide key={service.id + service.name}>
								<ServiceButton service={service} index={index} />
							</Carousel.Slide>
						))}
				</Carousel>
			</Box>
		);
	}

	return (
		<Box>


			<Grid columns={15} gutter="sm">
				{data?.map((service, index) => (
					<Grid.Col
						key={service.id + service.name}
						span={{
							base: 12,
							sm: 6,
							md: 5,
							lg: 3,
							xl: 3,
						}}
					>
						<ServiceButton service={service} index={index} />
					</Grid.Col>
				))}
			</Grid>
		</Box>
	);
};
