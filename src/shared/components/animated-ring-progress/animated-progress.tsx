'use client';

import { Progress, MantineColor } from '@mantine/core';
import { motion, useInView } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

type AnimatedProgressProps = {
	value: number;
	color?: MantineColor;
	size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
	radius?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
	delay?: number;
};

export const AnimatedProgress = ({
	value,
	color = 'green',
	size = 'sm',
	radius = 'xl',
	delay = 0,
}: AnimatedProgressProps) => {
	const ref = useRef(null);
	const isInView = useInView(ref, { once: true, margin: '-50px' });
	const [animatedValue, setAnimatedValue] = useState(0);

	useEffect(() => {
		if (isInView) {
			const startTime = Date.now();
			const duration = 1500;
			const delayMs = delay;

			const timer = setTimeout(() => {
				const animate = () => {
					const elapsed = Date.now() - startTime - delayMs;
					const progress = Math.min(elapsed / duration, 1);

					// Easing function - easeOutExpo
					const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);

					setAnimatedValue(value * eased);

					if (progress < 1) {
						requestAnimationFrame(animate);
					}
				};

				animate();
			}, delayMs);

			return () => clearTimeout(timer);
		}
	}, [isInView, value, delay]);

	return (
		<motion.div
			ref={ref}
			initial={{ opacity: 0, scaleX: 0 }}
			animate={isInView ? { opacity: 1, scaleX: 1 } : {}}
			transition={{ duration: 0.3, delay: delay / 1000 }}
			style={{ originX: 0 }}
		>
			<Progress
				value={animatedValue}
				color={color}
				size={size}
				radius={radius}
			/>
		</motion.div>
	);
};
