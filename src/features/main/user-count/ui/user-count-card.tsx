'use client';

import { DonutChart } from '@mantine/charts';
import {
	Box,
	ColorSwatch,
	Grid,
	Group,
	Paper,
	RingProgress,
	Stack,
	Text,
	ThemeIcon,
} from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import {
	IconUser,
	IconUserCog,
	IconBuildingSkyscraper,
	IconUsersGroup,
} from '@tabler/icons-react';
import { motion, useInView } from 'framer-motion';
import { useRef, useState, useEffect } from 'react';

import { AnimatedProgress, TReactFC } from '@/shared';

const RingProgressTitle: Record<string, string> = {
	ROLE_USER: 'Физические лица',
	ROLE_OPERATOR: 'Операторы',
	ROLE_ADMIN: 'Юридические лица',
	ROLE_LEGAL: 'Сотрудники юр.лиц',
};

const roleIcons: Record<string, any> = {
	ROLE_USER: IconUser,
	ROLE_OPERATOR: IconUserCog,
	ROLE_ADMIN: IconBuildingSkyscraper,
	ROLE_LEGAL: IconUsersGroup,
};

const roleGradients: Record<string, { from: string; to: string }> = {
	ROLE_USER: { from: '#11998e', to: '#38ef7d' },
	ROLE_OPERATOR: { from: '#fc4a1a', to: '#f7b733' },
	ROLE_ADMIN: { from: '#667eea', to: '#764ba2' },
	ROLE_LEGAL: { from: '#4facfe', to: '#00f2fe' },
};

// Animated Donut Chart Component
const AnimatedDonutChart = ({
	data,
	delay = 0,
}: {
	data: { value: number; color: string; name: string }[];
	delay?: number;
}) => {
	const ref = useRef(null);
	const isInView = useInView(ref, { once: true, margin: '-50px' });
	const [animatedData, setAnimatedData] = useState(
		data.map((d) => ({ ...d, value: 0 }))
	);

	useEffect(() => {
		if (isInView) {
			const startTime = Date.now();
			const duration = 1500;

			const timer = setTimeout(() => {
				const animate = () => {
					const elapsed = Date.now() - startTime - delay;
					const progress = Math.min(elapsed / duration, 1);
					const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);

					setAnimatedData(data.map((d) => ({ ...d, value: d.value * eased })));

					if (progress < 1) {
						requestAnimationFrame(animate);
					}
				};

				animate();
			}, delay);

			return () => clearTimeout(timer);
		}
	}, [isInView, data, delay]);

	return (
		<motion.div
			ref={ref}
			initial={{ scale: 0, rotate: -90 }}
			animate={isInView ? { scale: 1, rotate: 0 } : {}}
			transition={{ duration: 0.6, delay: delay / 1000, type: 'spring' }}
		>
			<DonutChart
				data={animatedData}
				size={140}
				thickness={18}
				paddingAngle={3}
				tooltipDataSource="segment"
			/>
		</motion.div>
	);
};

export const UserCountCard: TReactFC<{
	role: string;
	totalCount: { count: any; title: string; type: string }[];
	active: number;
	total: number;
	nonActive: number;
	deactivated: number;
	blocked: number;
	index?: number;
}> = ({ active, blocked, deactivated, nonActive, role, total, index = 0 }) => {
	const isMobile = useMediaQuery('(max-width: 48em)');
	const Icon = roleIcons[role] || IconUser;
	const gradient = roleGradients[role] || { from: '#667eea', to: '#764ba2' };

	const activePercent = total > 0 ? (active / total) * 100 : 0;

	const chartData = [
		{ value: active, color: 'var(--mantine-color-green-5)', name: 'Активные' },
		{
			value: nonActive,
			color: 'var(--mantine-color-gray-5)',
			name: 'Неактивные',
		},
		{
			value: blocked,
			color: 'var(--mantine-color-red-5)',
			name: 'Заблокированные',
		},
		{
			value: deactivated,
			color: 'var(--mantine-color-blue-5)',
			name: 'Деактивированные',
		},
	];

	return (
		<motion.div
			initial={{ opacity: 0, y: 30, scale: 0.95 }}
			animate={{ opacity: 1, y: 0, scale: 1 }}
			transition={{
				duration: 0.5,
				delay: index * 0.15,
				ease: [0.25, 0.46, 0.45, 0.94],
			}}
			whileHover={{ y: -5, transition: { duration: 0.2 } }}
		>
			<Paper
				p={isMobile ? 'sm' : 'lg'}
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

				<Grid gutter={isMobile ? 'xs' : 'md'}>
					{/* Left side - Title and stats */}
					<Grid.Col span={{ base: 12, sm: 6 }}>
						<Stack gap="md">
							<Group gap="md">
								<motion.div
									initial={{ scale: 0, rotate: -180 }}
									animate={{ scale: 1, rotate: 0 }}
									transition={{
										duration: 0.6,
										delay: index * 0.15 + 0.2,
										type: 'spring',
									}}
								>
									<ThemeIcon
										size={isMobile ? 44 : 56}
										radius="xl"
										variant="gradient"
										gradient={gradient}
										style={{ boxShadow: `0 4px 15px ${gradient.from}40` }}
									>
										<Icon size={isMobile ? 22 : 28} stroke={1.5} />
									</ThemeIcon>
								</motion.div>
								<Box>
									<Text size={isMobile ? 'md' : 'lg'} fw={700}>
										{RingProgressTitle[role]}
									</Text>
									<Text size="xs" c="dimmed">
										Категория пользователей
									</Text>
								</Box>
							</Group>

							<Box
								p="md"
								style={{
									background: `linear-gradient(135deg, ${gradient.from}10 0%, ${gradient.to}10 100%)`,
									borderRadius: 12,
									border: `1px solid ${gradient.from}20`,
								}}
							>
								<Text size="xs" c="dimmed" mb={4}>
									Общее количество
								</Text>
								<Group justify="space-between" align="flex-end">
									<AnimatedNumber value={total} delay={index * 150 + 300} />
									<AnimatedPercent value={activePercent} delay={index * 150 + 400} />
								</Group>
								<Box mt="xs">
									<AnimatedProgress
										value={activePercent}
										color="green"
										size="sm"
										radius="xl"
										delay={index * 150 + 500}
									/>
								</Box>
							</Box>
						</Stack>
					</Grid.Col>

					{/* Right side - Chart */}
					<Grid.Col span={{ base: 12, sm: 6 }}>
						{!isMobile && (
							<Box
								style={{
									display: 'flex',
									justifyContent: 'center',
									alignItems: 'center',
									height: '100%',
								}}
							>
								<AnimatedDonutChart data={chartData} delay={index * 150 + 400} />
							</Box>
						)}
					</Grid.Col>
				</Grid>

				{/* Bottom stats */}
				<Grid mt="md" gutter="xs">
					<Grid.Col span={{ base: 6, sm: 3 }}>
						<StatusBox
							label="Активные"
							count={active}
							color="var(--mantine-color-green-5)"
							isMobile={isMobile}
							index={index}
							delay={0}
						/>
					</Grid.Col>
					<Grid.Col span={{ base: 6, sm: 3 }}>
						<StatusBox
							label="Неактивные"
							count={nonActive}
							color="var(--mantine-color-gray-5)"
							isMobile={isMobile}
							index={index}
							delay={100}
						/>
					</Grid.Col>
					<Grid.Col span={{ base: 6, sm: 3 }}>
						<StatusBox
							label="Заблокированные"
							count={blocked}
							color="var(--mantine-color-red-5)"
							isMobile={isMobile}
							index={index}
							delay={200}
						/>
					</Grid.Col>
					<Grid.Col span={{ base: 6, sm: 3 }}>
						<StatusBox
							label="Деактивированные"
							count={deactivated}
							color="var(--mantine-color-blue-5)"
							isMobile={isMobile}
							index={index}
							delay={300}
						/>
					</Grid.Col>
				</Grid>
			</Paper>
		</motion.div>
	);
};

// Animated Number Component
const AnimatedNumber = ({ value, delay = 0 }: { value: number; delay?: number }) => {
	const ref = useRef(null);
	const isInView = useInView(ref, { once: true });
	const [displayValue, setDisplayValue] = useState(0);

	useEffect(() => {
		if (isInView) {
			const startTime = Date.now();
			const duration = 1500;

			const timer = setTimeout(() => {
				const animate = () => {
					const elapsed = Date.now() - startTime - delay;
					const progress = Math.min(elapsed / duration, 1);
					const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);

					setDisplayValue(Math.round(value * eased));

					if (progress < 1) {
						requestAnimationFrame(animate);
					}
				};

				animate();
			}, delay);

			return () => clearTimeout(timer);
		}
	}, [isInView, value, delay]);

	return (
		<motion.div
			ref={ref}
			initial={{ scale: 0.5, opacity: 0 }}
			animate={isInView ? { scale: 1, opacity: 1 } : {}}
			transition={{ delay: delay / 1000 }}
		>
			<Text size="xl" fw={700}>
				{displayValue.toLocaleString()}
			</Text>
		</motion.div>
	);
};

// Animated Percent Component
const AnimatedPercent = ({ value, delay = 0 }: { value: number; delay?: number }) => {
	const ref = useRef(null);
	const isInView = useInView(ref, { once: true });
	const [displayValue, setDisplayValue] = useState(0);

	useEffect(() => {
		if (isInView) {
			const startTime = Date.now();
			const duration = 1500;

			const timer = setTimeout(() => {
				const animate = () => {
					const elapsed = Date.now() - startTime - delay;
					const progress = Math.min(elapsed / duration, 1);
					const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);

					setDisplayValue(Math.round(value * eased));

					if (progress < 1) {
						requestAnimationFrame(animate);
					}
				};

				animate();
			}, delay);

			return () => clearTimeout(timer);
		}
	}, [isInView, value, delay]);

	return (
		<motion.div
			ref={ref}
			initial={{ opacity: 0 }}
			animate={isInView ? { opacity: 1 } : {}}
			transition={{ delay: delay / 1000 }}
		>
			<Text size="xs" c="green" fw={500}>
				{displayValue}% активных
			</Text>
		</motion.div>
	);
};

const StatusBox: TReactFC<{
	label: string;
	count: number;
	color: string;
	isMobile?: boolean;
	index: number;
	delay: number;
}> = ({ label, count, color, isMobile, index, delay }) => {
	const ref = useRef(null);
	const isInView = useInView(ref, { once: true });
	const [displayCount, setDisplayCount] = useState(0);

	useEffect(() => {
		if (isInView) {
			const startTime = Date.now();
			const duration = 1200;
			const totalDelay = index * 150 + 600 + delay;

			const timer = setTimeout(() => {
				const animate = () => {
					const elapsed = Date.now() - startTime - totalDelay;
					const progress = Math.min(elapsed / duration, 1);
					const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);

					setDisplayCount(Math.round(count * eased));

					if (progress < 1) {
						requestAnimationFrame(animate);
					}
				};

				animate();
			}, totalDelay);

			return () => clearTimeout(timer);
		}
	}, [isInView, count, index, delay]);

	return (
		<motion.div
			ref={ref}
			initial={{ opacity: 0, y: 20 }}
			animate={isInView ? { opacity: 1, y: 0 } : {}}
			transition={{ duration: 0.4, delay: (index * 150 + 600 + delay) / 1000 }}
		>
			<Box
				p="xs"
				style={{
					background: 'rgba(0, 0, 0, 0.02)',
					borderRadius: 8,
					textAlign: 'center',
				}}
			>
				<Group justify="center" gap={4} mb={4}>
					<ColorSwatch size={8} color={color} />
					<Text size="xs" c="dimmed">
						{label}
					</Text>
				</Group>
				<Text size={isMobile ? 'sm' : 'md'} fw={600}>
					{displayCount.toLocaleString()}
				</Text>
			</Box>
		</motion.div>
	);
};
