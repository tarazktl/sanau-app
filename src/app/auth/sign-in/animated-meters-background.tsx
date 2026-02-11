'use client';

import { Box, Text, ThemeIcon } from '@mantine/core';
import {
	IconBolt,
	IconDroplet,
	IconFlame,
	IconTemperatureSun,
	IconChartLine,
	IconGauge,
	IconWifi,
} from '@tabler/icons-react';
import { motion, useAnimation } from 'framer-motion';
import { useEffect, useMemo } from 'react';

// Meter types configuration
const meterTypes = [
	{
		id: 'electric',
		icon: IconBolt,
		gradient: { from: '#667eea', to: '#764ba2' },
		label: 'Электричество',
		angle: 0,
	},
	{
		id: 'water',
		icon: IconDroplet,
		gradient: { from: '#4facfe', to: '#00f2fe' },
		label: 'Вода',
		angle: 90,
	},
	{
		id: 'gas',
		icon: IconFlame,
		gradient: { from: '#fa709a', to: '#fee140' },
		label: 'Газ',
		angle: 180,
	},
	{
		id: 'heat',
		icon: IconTemperatureSun,
		gradient: { from: '#f093fb', to: '#f5576c' },
		label: 'Тепло',
		angle: 270,
	},
];

// Floating particle component
const FloatingParticle = ({
	delay,
	duration,
	size,
	x,
	y,
	color,
}: {
	delay: number;
	duration: number;
	size: number;
	x: number;
	y: number;
	color: string;
}) => (
	<motion.div
		style={{
			position: 'absolute',
			left: `${x}%`,
			top: `${y}%`,
			width: size,
			height: size,
			borderRadius: '50%',
			background: color,
			opacity: 0.3,
		}}
		animate={{
			y: [0, -30, 0],
			opacity: [0.2, 0.5, 0.2],
			scale: [1, 1.2, 1],
		}}
		transition={{
			duration,
			delay,
			repeat: Infinity,
			ease: 'easeInOut',
		}}
	/>
);

// Connection line component
const ConnectionLine = ({
	x1,
	y1,
	x2,
	y2,
	delay,
}: {
	x1: number;
	y1: number;
	x2: number;
	y2: number;
	delay: number;
}) => (
	<motion.line
		x1={x1}
		y1={y1}
		x2={x2}
		y2={y2}
		stroke="url(#lineGradient)"
		strokeWidth="1"
		strokeDasharray="5,5"
		initial={{ pathLength: 0, opacity: 0 }}
		animate={{ pathLength: 1, opacity: 0.4 }}
		transition={{
			duration: 2,
			delay,
			ease: 'easeInOut',
		}}
	/>
);

// Orbiting meter icon
const OrbitingMeter = ({
	meter,
	index,
	centerX,
	centerY,
	radius,
}: {
	meter: (typeof meterTypes)[0];
	index: number;
	centerX: number;
	centerY: number;
	radius: number;
}) => {
	const Icon = meter.icon;
	const startAngle = (index * 360) / meterTypes.length;

	return (
		<motion.div
			style={{
				position: 'absolute',
				left: centerX,
				top: centerY,
			}}
			animate={{
				rotate: [startAngle, startAngle + 360],
			}}
			transition={{
				duration: 30,
				repeat: Infinity,
				ease: 'linear',
			}}
		>
			<motion.div
				style={{
					position: 'absolute',
					transform: `translateX(${radius}px) translateY(-50%)`,
				}}
				animate={{
					rotate: [-startAngle, -(startAngle + 360)],
				}}
				transition={{
					duration: 30,
					repeat: Infinity,
					ease: 'linear',
				}}
			>
				<motion.div
					initial={{ scale: 0, opacity: 0 }}
					animate={{ scale: 1, opacity: 1 }}
					transition={{
						delay: index * 0.2,
						duration: 0.5,
						ease: 'backOut',
					}}
				>
					{/* Glow effect */}
					<motion.div
						style={{
							position: 'absolute',
							inset: -10,
							borderRadius: '50%',
							background: `radial-gradient(circle, ${meter.gradient.from}40 0%, transparent 70%)`,
						}}
						animate={{
							scale: [1, 1.3, 1],
							opacity: [0.5, 0.8, 0.5],
						}}
						transition={{
							duration: 2,
							delay: index * 0.3,
							repeat: Infinity,
							ease: 'easeInOut',
						}}
					/>
					<ThemeIcon
						variant="gradient"
						gradient={meter.gradient}
						size={56}
						radius="xl"
						style={{
							boxShadow: `0 4px 20px ${meter.gradient.from}60`,
						}}
					>
						<Icon size={28} />
					</ThemeIcon>
				</motion.div>
			</motion.div>
		</motion.div>
	);
};

// Data visualization ring
const DataRing = ({
	radius,
	color,
	delay,
	duration,
}: {
	radius: number;
	color: string;
	delay: number;
	duration: number;
}) => (
	<motion.circle
		cx="50%"
		cy="50%"
		r={radius}
		fill="none"
		stroke={color}
		strokeWidth="1"
		strokeDasharray="4,8"
		initial={{ opacity: 0, scale: 0.8 }}
		animate={{
			opacity: [0.1, 0.3, 0.1],
			scale: [0.95, 1, 0.95],
			rotate: [0, 360],
		}}
		transition={{
			duration,
			delay,
			repeat: Infinity,
			ease: 'linear',
		}}
		style={{ transformOrigin: '50% 50%' }}
	/>
);

// Pulse ring effect
const PulseRing = ({ delay }: { delay: number }) => (
	<motion.div
		style={{
			position: 'absolute',
			left: '50%',
			top: '50%',
			width: 100,
			height: 100,
			marginLeft: -50,
			marginTop: -50,
			borderRadius: '50%',
			border: '2px solid rgba(102, 126, 234, 0.3)',
		}}
		initial={{ scale: 0.5, opacity: 1 }}
		animate={{ scale: 3, opacity: 0 }}
		transition={{
			duration: 3,
			delay,
			repeat: Infinity,
			ease: 'easeOut',
		}}
	/>
);

// Stats counter animation
const AnimatedStat = ({
	value,
	label,
	delay,
	color,
}: {
	value: string;
	label: string;
	delay: number;
	color: string;
}) => (
	<motion.div
		initial={{ opacity: 0, y: 20 }}
		animate={{ opacity: 1, y: 0 }}
		transition={{ delay, duration: 0.6 }}
		style={{
			textAlign: 'center',
			padding: '8px 16px',
			borderRadius: 12,
			background: 'rgba(255, 255, 255, 0.05)',
			backdropFilter: 'blur(10px)',
			border: '1px solid rgba(255, 255, 255, 0.1)',
		}}
	>
		<motion.div
			style={{ fontSize: 24, fontWeight: 700, color }}
			animate={{ scale: [1, 1.05, 1] }}
			transition={{ duration: 2, repeat: Infinity }}
		>
			{value}
		</motion.div>
		<Text size="xs" c="dimmed" style={{ color: 'rgba(255,255,255,0.6)' }}>
			{label}
		</Text>
	</motion.div>
);

// Main animated background component
export const AnimatedMetersBackground = () => {
	// Generate random particles
	const particles = useMemo(
		() =>
			Array.from({ length: 20 }, (_, i) => ({
				id: i,
				x: Math.random() * 100,
				y: Math.random() * 100,
				size: Math.random() * 6 + 2,
				delay: Math.random() * 2,
				duration: Math.random() * 3 + 2,
				color:
					i % 4 === 0
						? '#667eea'
						: i % 4 === 1
							? '#4facfe'
							: i % 4 === 2
								? '#fa709a'
								: '#f093fb',
			})),
		[]
	);

	return (
		<Box
			style={{
				position: 'relative',
				width: '100%',
				height: '100%',
				background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
				overflow: 'hidden',
			}}
		>
			{/* Gradient overlay */}
			<Box
				style={{
					position: 'absolute',
					inset: 0,
					background:
						'radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,0.4) 100%)',
				}}
			/>

			{/* Animated grid lines */}
			<svg
				style={{
					position: 'absolute',
					inset: 0,
					width: '100%',
					height: '100%',
					opacity: 0.1,
				}}
			>
				<defs>
					<pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
						<path
							d="M 50 0 L 0 0 0 50"
							fill="none"
							stroke="rgba(255,255,255,0.3)"
							strokeWidth="0.5"
						/>
					</pattern>
				</defs>
				<rect width="100%" height="100%" fill="url(#grid)" />
			</svg>

			{/* Floating particles */}
			{particles.map((p) => (
				<FloatingParticle key={p.id} {...p} />
			))}

			{/* Pulse rings at center */}
			<PulseRing delay={0} />
			<PulseRing delay={1} />
			<PulseRing delay={2} />

			{/* SVG for data rings and connections */}
			<svg
				style={{
					position: 'absolute',
					inset: 0,
					width: '100%',
					height: '100%',
				}}
			>
				<defs>
					<linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
						<stop offset="0%" stopColor="#667eea" stopOpacity="0.5" />
						<stop offset="100%" stopColor="#4facfe" stopOpacity="0.5" />
					</linearGradient>
				</defs>

				{/* Data visualization rings */}
				<DataRing radius={80} color="rgba(102, 126, 234, 0.3)" delay={0} duration={20} />
				<DataRing radius={120} color="rgba(79, 172, 254, 0.2)" delay={0.5} duration={25} />
				<DataRing radius={160} color="rgba(250, 112, 154, 0.15)" delay={1} duration={30} />
			</svg>

			{/* Central logo/hub */}
			<motion.div
				style={{
					position: 'absolute',
					left: '50%',
					top: '50%',
					transform: 'translate(-50%, -50%)',
					zIndex: 10,
				}}
				initial={{ scale: 0, opacity: 0 }}
				animate={{ scale: 1, opacity: 1 }}
				transition={{ duration: 0.8, ease: 'backOut' }}
			>
				{/* Central glow */}
				<motion.div
					style={{
						position: 'absolute',
						inset: -30,
						borderRadius: '50%',
						background:
							'radial-gradient(circle, rgba(102, 126, 234, 0.4) 0%, transparent 70%)',
					}}
					animate={{
						scale: [1, 1.2, 1],
						opacity: [0.5, 0.8, 0.5],
					}}
					transition={{
						duration: 3,
						repeat: Infinity,
						ease: 'easeInOut',
					}}
				/>

				{/* Central icon */}
				<ThemeIcon
					variant="gradient"
					gradient={{ from: '#667eea', to: '#764ba2' }}
					size={80}
					radius="xl"
					style={{
						boxShadow: '0 8px 32px rgba(102, 126, 234, 0.5)',
					}}
				>
					<IconGauge size={40} />
				</ThemeIcon>

				{/* Wifi signal indicator */}
				<motion.div
					style={{
						position: 'absolute',
						top: -8,
						right: -8,
					}}
					animate={{ scale: [1, 1.1, 1] }}
					transition={{ duration: 1.5, repeat: Infinity }}
				>
					<ThemeIcon
						variant="gradient"
						gradient={{ from: '#00f2fe', to: '#4facfe' }}
						size={28}
						radius="xl"
					>
						<IconWifi size={14} />
					</ThemeIcon>
				</motion.div>
			</motion.div>

			{/* Orbiting meter icons */}
			{meterTypes.map((meter, index) => (
				<OrbitingMeter
					key={meter.id}
					meter={meter}
					index={index}
					centerX={typeof window !== 'undefined' ? window.innerWidth * 0.3 : 300}
					centerY={typeof window !== 'undefined' ? window.innerHeight * 0.5 : 400}
					radius={180}
				/>
			))}

			{/* Stats at bottom */}
			<motion.div
				style={{
					position: 'absolute',
					bottom: 40,
					left: '50%',
					transform: 'translateX(-50%)',
					display: 'flex',
					gap: 24,
					zIndex: 20,
				}}
			>
				<AnimatedStat value="10K+" label="Счетчиков" delay={0.5} color="#667eea" />
				<AnimatedStat value="99.9%" label="Uptime" delay={0.7} color="#4facfe" />
				<AnimatedStat value="24/7" label="Мониторинг" delay={0.9} color="#fa709a" />
			</motion.div>

			{/* SANAU branding */}
			<motion.div
				style={{
					position: 'absolute',
					top: '50%',
					left: '50%',
					transform: 'translate(-50%, -50%)',
					textAlign: 'center',
					zIndex: 5,
					marginTop: 180,
				}}
				initial={{ opacity: 0, y: 30 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ delay: 1.2, duration: 0.8 }}
			>
				<Text
					style={{
						fontSize: 48,
						fontWeight: 800,
						background: 'linear-gradient(135deg, #fff 0%, #a8b4c4 100%)',
						WebkitBackgroundClip: 'text',
						WebkitTextFillColor: 'transparent',
						letterSpacing: 4,
					}}
				>
					SANAU
				</Text>
				<Text
					size="sm"
					style={{
						color: 'rgba(255,255,255,0.6)',
						letterSpacing: 8,
						marginTop: 4,
					}}
				>
					SaaS платформа
				</Text>
			</motion.div>

			{/* Animated chart icon */}
			<motion.div
				style={{
					position: 'absolute',
					top: 30,
					right: 30,
				}}
				initial={{ opacity: 0, scale: 0.5 }}
				animate={{ opacity: 1, scale: 1 }}
				transition={{ delay: 1.5, duration: 0.5 }}
			>
				<motion.div
					animate={{ y: [0, -5, 0] }}
					transition={{ duration: 2, repeat: Infinity }}
				>
					<ThemeIcon
						variant="light"
						color="blue"
						size={44}
						radius="md"
						style={{ background: 'rgba(255,255,255,0.1)' }}
					>
						<IconChartLine size={24} color="rgba(255,255,255,0.8)" />
					</ThemeIcon>
				</motion.div>
			</motion.div>
		</Box>
	);
};
