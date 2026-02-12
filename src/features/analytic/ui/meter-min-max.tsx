import { Badge, Box, Group, Paper, Stack, Text, ThemeIcon } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { IconTrendingDown, IconTrendingUp } from '@tabler/icons-react';
import { motion } from 'framer-motion';

import { TReactFC } from '@/shared/types';

interface IMinMaxProps {
	meterName: string;
	meterType: string;
	percentageDirection: 'up' | 'down';
	title: string;
	percentage: number;
}

export const MeterMinMax: TReactFC<IMinMaxProps> = ({
	meterName,
	meterType,
	percentageDirection,
	title,
	percentage,
}) => {
	const isMobile = useMediaQuery('(max-width: 768px)');

	const isIncrease = percentageDirection === 'up' && percentage !== 0;

	return (
		<motion.div
			initial={{ opacity: 0, scale: 0.95 }}
			animate={{ opacity: 1, scale: 1 }}
			whileHover={{ y: -4 }}
			transition={{ duration: 0.3 }}
		>
		<Paper
			style={{
				borderRadius: 16,
				padding: isMobile ? '20px 16px' : '24px 20px',
				background: isIncrease
					? 'linear-gradient(135deg, rgba(255,107,107,0.08) 0%, rgba(250,82,82,0.12) 100%)'
					: 'linear-gradient(135deg, rgba(81,207,102,0.08) 0%, rgba(55,178,77,0.12) 100%)',
				border: `1.5px solid ${isIncrease ? 'rgba(255,107,107,0.2)' : 'rgba(81,207,102,0.2)'}`,
				boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
				cursor: 'pointer',
				position: 'relative',
				overflow: 'hidden',
			}}
		>
			{/* Decorative background element */}
			<Box
				style={{
					position: 'absolute',
					top: -20,
					right: -20,
					width: 100,
					height: 100,
					borderRadius: '50%',
					background: isIncrease
						? 'radial-gradient(circle, rgba(255,107,107,0.15) 0%, transparent 70%)'
						: 'radial-gradient(circle, rgba(81,207,102,0.15) 0%, transparent 70%)',
					pointerEvents: 'none',
				}}
			/>

			<Group justify="space-between" mb={12} style={{ position: 'relative' }}>
				<Text fz={13} c="dimmed" fw={500} tt="uppercase" style={{ letterSpacing: 0.5 }}>
					{title}
				</Text>
				<ThemeIcon
					variant="gradient"
					gradient={
						isIncrease
							? { from: '#ff6b6b', to: '#fa5252' }
							: { from: '#51cf66', to: '#37b24d' }
					}
					size={36}
					//color='white'
					radius="md"
				>
					{isIncrease ? (
						<IconTrendingUp size={20} />
					) : (
						<IconTrendingDown size={20} />
					)}
				</ThemeIcon>
			</Group>

			<Stack gap={8} style={{ position: 'relative' }}>
				<Text fz={isMobile ? 16 : 18} c="gray.9" fw={700} lineClamp={1}>
					{meterName}
				</Text>
				<Group gap={8}>
					<Badge
						variant="light"
						color={isIncrease ? 'red' : 'green'}
						size="md"
						radius="sm"
						fw={600}
					>
						{meterType.toUpperCase()}
					</Badge>
					<Badge
						variant="gradient"
						gradient={
							isIncrease
								? { from: '#ff6b6b', to: '#fa5252' }
								: { from: '#51cf66', to: '#37b24d' }
						}
						size="md"
						radius="sm"
					>
						{percentage !== 0 ? `${percentage}%` : '0%'}
					</Badge>
				</Group>
			</Stack>
		</Paper>
		</motion.div>
	);
};
