'use client';

import { IMetersDashboardInfo } from '@/entities/service/types/main-counts';
import { TReactFC } from '@/shared';
import { DonutChart } from '@mantine/charts';
import { Box, ColorSwatch, Divider, Group, Stack, Text, Title, Paper, Badge } from '@mantine/core';
import { IconBolt, IconDroplet, IconFlame, IconTemperature, IconChartDonut } from '@tabler/icons-react';
import { motion } from 'framer-motion';

const RingProgressColor: any = {
	active: '#4caf50',
	inactive: '#ff9800',
	deleted: '#e0e0e0',
};

const RingProgressName: any = {
	electric: 'Электроэнергия',
	water: 'Вода',
	gas: 'Газ',
	warm: 'Тепло',
};

const RingProgressCountName: any = {
	active: 'Активные',
	inactive: 'Неактивные',
	deleted: 'Заблокированные',
};

const icons: Record<string, any> = {
	electric: IconBolt,
	water: IconDroplet,
	gas: IconFlame,
	warm: IconTemperature,
};

const gradients: Record<string, { from: string; to: string }> = {
	electric: { from: '#667eea', to: '#764ba2' },
	water: { from: '#4facfe', to: '#00f2fe' },
	gas: { from: '#fa709a', to: '#fee140' },
	warm: { from: '#f093fb', to: '#f5576c' },
};

type Transformed = {
	[key: string]: { label: string; count: number }[];
};

export const MeterCountDonutChart: TReactFC<IMetersDashboardInfo> = ({
	total,
	totalCount,
}) => {
	const transformed = totalCount.reduce<Transformed>((result, item) => {
		const { commonType, ...rest } = item;
		result[commonType] = Object.entries(rest)
			.filter(([key]) => key !== 'total')
			.map(([key, value]) => ({
				label: key,
				count: value as number,
			}));
		return result;
	}, {});

	const meterTypes = ['electric', 'water', 'gas', 'warm'].filter(
		(type) => transformed[type]
	);

	return (
		<Paper
			p="lg"
			radius="lg"
			style={{
				background: '#fff',
				boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
				border: '1px solid rgba(0, 0, 0, 0.05)',
				height: '100%',
			}}
		>
			{/* Header */}
			<motion.div
				initial={{ opacity: 0, y: -10 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.5 }}
			>
				<Group justify="space-between" mb="md">
					<Group gap="sm">
						<Box
							style={{
								background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
								borderRadius: 8,
								padding: 6,
								display: 'flex',
							}}
						>
							<IconChartDonut size={18} color="white" />
						</Box>
						<Text fw={600} size="sm">
							Общая статистика
						</Text>
					</Group>
					<Badge
						variant="gradient"
						gradient={{ from: '#667eea', to: '#764ba2' }}
						size="lg"
					>
						{total?.toLocaleString() ?? 0}
					</Badge>
				</Group>
			</motion.div>

			<Divider mb="md" />

			{/* Charts Grid */}
			<Stack gap="md">
				{meterTypes.map((type, index) => {
					const Icon = icons[type];
					const gradient = gradients[type];
					const data = transformed[type] || [];
					const typeTotal = data.reduce((sum, item) => sum + item.count, 0);

					return (
						<motion.div
							key={type}
							initial={{ opacity: 0, scale: 0.9 }}
							animate={{ opacity: 1, scale: 1 }}
							transition={{ duration: 0.4, delay: index * 0.1 }}
						>
							<Paper
								p="sm"
								radius="md"
								style={{
									background: `linear-gradient(135deg, ${gradient.from}10 0%, ${gradient.to}10 100%)`,
									border: `1px solid ${gradient.from}30`,
								}}
							>
								<Group justify="space-between" wrap="nowrap">
									<Group gap="xs" wrap="nowrap">
										<Box
											style={{
												background: `linear-gradient(135deg, ${gradient.from}, ${gradient.to})`,
												borderRadius: 6,
												padding: 4,
												display: 'flex',
											}}
										>
											<Icon size={14} color="white" />
										</Box>
										<Box>
											<Text size="xs" fw={600}>
												{RingProgressName[type]}
											</Text>
											<Text size="xs" c="dimmed">
												{typeTotal.toLocaleString()} шт.
											</Text>
										</Box>
									</Group>
									<DonutChart
										size={60}
										thickness={6}
										paddingAngle={3}
										data={
											data.map((item) => ({
												name: RingProgressCountName[item.label],
												value: item.count,
												color: RingProgressColor[item.label],
											})) || []
										}
									/>
								</Group>
							</Paper>
						</motion.div>
					);
				})}
			</Stack>

			{/* Legend */}
			<Divider my="md" />
			<Group justify="center" gap="md">
				{Object.entries(RingProgressCountName).map(([key, name]) => (
					<Group key={key} gap={4}>
						<ColorSwatch size={10} color={RingProgressColor[key]} />
						<Text size="xs" c="dimmed">
							{name as string}
						</Text>
					</Group>
				))}
			</Group>
		</Paper>
	);
};
