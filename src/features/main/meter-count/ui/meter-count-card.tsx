'use client';

import { Box, Group, Text, ThemeIcon } from '@mantine/core';
import { Card } from '@mantine/core';
import { Stack } from '@mantine/core';
import { IconBolt, IconDroplet, IconFlame, IconTemperature } from '@tabler/icons-react';
import { motion } from 'framer-motion';

import { AnimatedRingProgress, CustomBadge, TReactFC } from '@/shared';

type IPowerCardItemProps = {
	active: number;
	inactive: number;
	deleted: number;
	commonType: string;
	total: number;
	isActive: boolean;
	index?: number;
};

const name = {
	electric: 'Электроэнергия',
	water: 'Водоснабжение',
	gas: 'Газоснабжение',
	warm: 'Теплоснабжение',
} as Record<string, string>;

const gradients = {
	electric: { from: '#667eea', to: '#764ba2' },
	water: { from: '#4facfe', to: '#00f2fe' },
	gas: { from: '#fa709a', to: '#fee140' },
	warm: { from: '#f093fb', to: '#f5576c' },
} as Record<string, { from: string; to: string }>;

const icons = {
	electric: IconBolt,
	water: IconDroplet,
	gas: IconFlame,
	warm: IconTemperature,
} as Record<string, any>;

export const MeterCountCard: TReactFC<IPowerCardItemProps> = ({
	active,
	inactive,
	deleted,
	commonType,
	total,
	isActive,
	index = 0,
}) => {
	const Icon = icons[commonType];
	const gradient = gradients[commonType];
	const activePercent = total > 0 ? (active / total) * 100 : 0;
	const inactivePercent = total > 0 ? (inactive / total) * 100 : 0;
	const deletedPercent = total > 0 ? (deleted / total) * 100 : 0;

	return (
		<motion.div
			initial={{ opacity: 0, y: 30, scale: 0.95 }}
			animate={{ opacity: 1, y: 0, scale: 1 }}
			transition={{
				duration: 0.5,
				delay: index * 0.1,
				ease: [0.25, 0.46, 0.45, 0.94],
			}}
			whileHover={{ y: -5, transition: { duration: 0.2 } }}
		>
			<Card
				padding="lg"
				radius="lg"
				style={{
					background: '#fff',
					boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
					border: '1px solid rgba(0, 0, 0, 0.05)',
					overflow: 'hidden',
					position: 'relative',
				}}
			>
				{/* Gradient accent bar */}
				<Box
					style={{
						position: 'absolute',
						top: 0,
						left: 0,
						right: 0,
						height: 4,
						background: `linear-gradient(90deg, ${gradient.from}, ${gradient.to})`,
					}}
				/>

				{/* Status badge */}
				<Box style={{ position: 'absolute', top: 16, right: 16 }}>
					<CustomBadge
						label={isActive ? 'Активно' : 'Неактивно'}
						color={isActive ? '#e8f5e9' : '#ffebee'}
						boxColor={isActive ? '#4caf50' : '#f44336'}
					/>
				</Box>

				<Group gap="lg" wrap="nowrap">
					{/* Icon with gradient background */}
					<motion.div
						initial={{ scale: 0, rotate: -180 }}
						animate={{ scale: 1, rotate: 0 }}
						transition={{ duration: 0.6, delay: index * 0.1 + 0.2, type: 'spring' }}
					>
						<ThemeIcon
							size={56}
							radius="xl"
							variant="gradient"
							gradient={gradient}
							style={{ boxShadow: `0 4px 15px ${gradient.from}40` }}
						>
							<Icon size={28} stroke={1.5} />
						</ThemeIcon>
					</motion.div>

					{/* Title and total */}
					<Stack gap={4}>
						<Text size="sm" c="dimmed" fw={500}>
							{name[commonType]}
						</Text>
						<motion.div
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							transition={{ delay: index * 0.1 + 0.3 }}
						>
							<Text size="xl" fw={700} style={{ lineHeight: 1 }}>
								{total.toLocaleString()}
							</Text>
						</motion.div>
						<Text size="xs" c="dimmed">
							всего приборов учета
						</Text>
					</Stack>
				</Group>

				{/* Animated Ring Progress */}
				<Group justify="center" mt="lg">
					<AnimatedRingProgress
						size={100}
						thickness={8}
						delay={index * 100 + 300}
						sections={[
							{ value: activePercent, color: 'green' },
							{ value: inactivePercent, color: 'gray' },
							{ value: deletedPercent, color: 'red' },
						]}
					/>
				</Group>

				{/* Stats */}
				<Stack gap="xs" mt="md">
					<StatRow label="Активные" value={active} color="#4caf50" index={index} delay={0} />
					<StatRow label="Неактивные" value={inactive} color="#9e9e9e" index={index} delay={100} />
					<StatRow label="Заблокированные" value={deleted} color="#f44336" index={index} delay={200} />
				</Stack>
			</Card>
		</motion.div>
	);
};

const StatRow: TReactFC<{ label: string; value: number; color: string; index: number; delay: number }> = ({
	label,
	value,
	color,
	index,
	delay,
}) => (
	<motion.div
		initial={{ opacity: 0, x: -20 }}
		animate={{ opacity: 1, x: 0 }}
		transition={{ duration: 0.4, delay: index * 0.1 + 0.5 + delay / 1000 }}
	>
		<Group justify="space-between">
			<Group gap="xs">
				<Box
					style={{
						width: 8,
						height: 8,
						borderRadius: '50%',
						backgroundColor: color,
					}}
				/>
				<Text size="sm" c="dimmed">
					{label}
				</Text>
			</Group>
			<Text size="sm" fw={600}>
				{value.toLocaleString()}
			</Text>
		</Group>
	</motion.div>
);
