'use client';

import { Grid, SimpleGrid } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { useQuery } from '@tanstack/react-query';

import {
	getMetersCount,
	getServiceStatus,
} from '@/entities/service/api/service-api';

import { TReactFC } from '@/shared';

import { MeterCountCard } from './ui/meter-count-card';
import { MeterCountCardMobile } from './ui/meter-count-card-mobile';
import { MeterCountDonutChart } from './ui/meter-count-donut-chart';

export const MeterCountList: TReactFC = () => {
	const { data: meterData } = useQuery({
		queryKey: ['meter-count'],
		queryFn: getMetersCount,
	});

	const { data: serviceData } = useQuery({
		queryKey: ['service-status'],
		queryFn: getServiceStatus,
	});

	const items =
		meterData?.totalCount.filter((item) =>
			serviceData?.some((s) => s.type === item.commonType)
		) ?? [];

	const isMobile = useMediaQuery('(max-width: 48em)');

	return (
		<Grid columns={12} gutter="md">
			{/* Список карточек: на мобилке на всю ширину, на md занимает 8/12 */}
			<Grid.Col span={{ base: 12, md: 8 }} order={{ base: 1, md: 1 }}>
				<SimpleGrid cols={{ base: 1, xs: 1, sm: 1, md: 2, lg: 2 }} spacing="md">
					{items.map((item, idx) => {
						const isActive =
							serviceData?.find((s) => s.type === item.commonType)?.active ??
							false;

						if (isMobile) {
							return (
								<MeterCountCardMobile
									totalCount={meterData?.totalCount ?? []}
									key={`${item.commonType}-${idx}`}
									{...item}
									isActive={isActive}
								/>
							);
						}

						return (
							<MeterCountCard
								key={`${item.commonType}-${idx}`}
								{...item}
								isActive={isActive}
							/>
						);
					})}
				</SimpleGrid>
			</Grid.Col>

			{/* Диаграмма: на мобилке ниже, растягивается на 100%; на md — 4/12 справа */}
			{!isMobile && (
				<Grid.Col span={{ base: 12, md: 4 }} order={{ base: 2, md: 2 }}>
					{meterData && meterData.totalCount.length > 0 && (
						<MeterCountDonutChart {...meterData} />
					)}
				</Grid.Col>
			)}
		</Grid>
	);
};
