'use client';

import { RingProgress, Text } from '@mantine/core';
import { motion, useMotionValue, useSpring, useInView, useTransform } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

type Section = {
	value: number;
	color: string;
};

type AnimatedRingProgressProps = {
	sections: Section[];
	size?: number;
	thickness?: number;
	roundCaps?: boolean;
	showPercent?: boolean;
	delay?: number;
};

export const AnimatedRingProgress = ({
	sections,
	size = 100,
	thickness = 8,
	roundCaps = true,
	showPercent = true,
	delay = 0,
}: AnimatedRingProgressProps) => {
	const ref = useRef(null);
	const isInView = useInView(ref, { once: true, margin: '-50px' });
	const [animatedSections, setAnimatedSections] = useState<Section[]>(
		sections.map((s) => ({ ...s, value: 0 }))
	);
	const [displayPercent, setDisplayPercent] = useState(0);

	const mainPercent = sections[0]?.value || 0;

	useEffect(() => {
		if (isInView) {
			const startTime = Date.now();
			const duration = 1500; // 1.5 seconds
			const delayMs = delay;

			const timer = setTimeout(() => {
				const animate = () => {
					const elapsed = Date.now() - startTime - delayMs;
					const progress = Math.min(elapsed / duration, 1);

					// Easing function - easeOutExpo for smooth deceleration
					const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);

					setAnimatedSections(
						sections.map((s) => ({
							...s,
							value: s.value * eased,
						}))
					);
					setDisplayPercent(Math.round(mainPercent * eased));

					if (progress < 1) {
						requestAnimationFrame(animate);
					}
				};

				animate();
			}, delayMs);

			return () => clearTimeout(timer);
		}
	}, [isInView, sections, delay, mainPercent]);

	return (
		<motion.div
			ref={ref}
			initial={{ scale: 0.8, opacity: 0 }}
			animate={isInView ? { scale: 1, opacity: 1 } : {}}
			transition={{ duration: 0.4, delay: delay / 1000 }}
		>
			<RingProgress
				size={size}
				thickness={thickness}
				roundCaps={roundCaps}
				sections={animatedSections}
				label={
					showPercent && (
						<Text size="xs" ta="center" fw={600}>
							{displayPercent}%
						</Text>
					)
				}
			/>
		</motion.div>
	);
};
