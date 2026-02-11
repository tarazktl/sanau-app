'use client';

import { Grid, SimpleGrid, Title, Text, Group, Box, Skeleton, Paper } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { IconDeviceAnalytics } from '@tabler/icons-react';

import {
	getMetersCount,
	getServiceStatus,
} from '@/entities/service/api/service-api';

import { TReactFC } from '@/shared';

import { MeterCountCard } from './ui/meter-count-card';
import { MeterCountCardMobile } from './ui/meter-count-card-mobile';
import { MeterCountDonutChart } from './ui/meter-count-donut-chart';

// Skeleton card for loading state
const MeterCardSkeleton = () => (
	<Paper
		p="lg"
		radius="lg"
		withBorder
		style={{
			height: 320,
			background: 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(249,250,251,0.9) 100%)',
		}}
	>
		<Group justify="space-between" mb="md">
			<Skeleton height={40} width={40} radius="md" />
			<Skeleton height={24} width={80} radius="xl" />
		</Group>
		<Skeleton height={32} width="60%" mb="sm" />
		<Skeleton height={16} width="40%" mb="md" />
		<Group gap="xs">
			<Skeleton height={8} style={{ flex: 1 }} radius="xl" />
		</Group>
		<Group mt="sm" gap="xs">
			<Skeleton height={12} width={60} />
			<Skeleton height={12} width={60} />
		</Group>
	</Paper>
);

// Skeleton for donut chart
const DonutChartSkeleton = () => (
	<Paper
		p="lg"
		radius="lg"
		withBorder
		style={{
			height: '100%',
			minHeight: 380,
			display: 'flex',
			flexDirection: 'column',
			alignItems: 'center',
			justifyContent: 'center',
		}}
	>
		<Skeleton height={300} width={200} circle mb="md" />
		<Skeleton height={20} width={120} mb="xs" />
		<Skeleton height={16} width={80} />
	</Paper>
);

const containerVariants = {
	hidden: { opacity: 0 },
	visible: {
		opacity: 1,
		transition: {
			staggerChildren: 0.1,
			delayChildren: 0.2,
		},
	},
};

export const MeterCountList: TReactFC = () => {
	const { data: meterData, isLoading: isMeterLoading } = useQuery({
		queryKey: ['meter-count'],
		queryFn: getMetersCount,
	});

	const { data: serviceData, isLoading: isServiceLoading } = useQuery({
		queryKey: ['service-status'],
		queryFn: getServiceStatus,
	});

	const isLoading = isMeterLoading || isServiceLoading;

	const items =
		meterData?.totalCount.filter((item) =>
			serviceData?.some((s) => s.type === item.commonType)
		) ?? [];

	const isMobile = useMediaQuery('(max-width: 48em)');

	return (
		<Box pt='md'>
			{/* Section Header */}
			<motion.div
				initial={{ opacity: 0, x: -20 }}
				animate={{ opacity: 1, x: 0 }}
				transition={{ duration: 0.5 }}
			>
				<Group mb="lg" gap="sm">
					<motion.div
						initial={{ scale: 0, rotate: -180 }}
						animate={{ scale: 1, rotate: 0 }}
						transition={{ duration: 0.6, type: 'spring' }}
					>
						<Box
							style={{
								background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
								borderRadius: 12,
								padding: 8,
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
							}}
						>
							<IconDeviceAnalytics size={24} color="white" />
						</Box>
					</motion.div>
					<Box>
						<Title order={4} fw={600}>
							Приборы учёта
						</Title>
						<Text size="sm" c="dimmed">
							Статистика по всем типам счётчиков
						</Text>
					</Box>
				</Group>
			</motion.div>

			<Grid columns={12} gutter="md">
				{/* Cards Grid */}
				<Grid.Col span={{ base: 12, md: 8 }} order={{ base: 1, md: 1 }}>
					<motion.div
						variants={containerVariants}
						initial="hidden"
						animate="visible"
					>
						<SimpleGrid cols={{ base: 1, xs: 1, sm: 1, md: 2, lg: 2 }} spacing="md">
							{isLoading ? (
								// Show 4 skeleton cards while loading
								<>
									<MeterCardSkeleton />
									<MeterCardSkeleton />
									<MeterCardSkeleton />
									<MeterCardSkeleton />
								</>
							) : (
								items.map((item, idx) => {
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
											index={idx}
										/>
									);
								})
							)}
						</SimpleGrid>
					</motion.div>
				</Grid.Col>

				{/* Donut Chart */}
				{!isMobile && (
					<Grid.Col span={{ base: 12, md: 4 }} order={{ base: 2, md: 2 }}>
						<motion.div
							initial={{ opacity: 0, x: 50 }}
							animate={{ opacity: 1, x: 0 }}
							transition={{ duration: 0.6, delay: 0.3 }}
							style={{
								height: '100%'
							}}
						>
							{isLoading ? (
								<DonutChartSkeleton />
							) : (
								meterData && meterData.totalCount.length > 0 && (
									<MeterCountDonutChart {...meterData} />
								)
							)}
						</motion.div>
					</Grid.Col>
				)}
			</Grid>
		</Box>
	);
};
