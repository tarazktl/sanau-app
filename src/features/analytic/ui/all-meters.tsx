import { getAllMeters } from '@/entities/analytics/api/analytic-api';

import { DonutChart } from '@mantine/charts';
import {
	Badge,
	Box,
	Divider,
	Grid,
	Group,
	Paper,
	Progress,
	Select,
	Skeleton,
	Stack,
	Text,
	ThemeIcon,
	Tooltip,
} from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { IconChartDonut3, IconDeviceMobileMessage } from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { useQueryState } from 'nuqs';

import { useParams } from 'next/navigation';

import { useState } from 'react';

import { TReactFC } from '@/shared';
import {
	GROUP_BY,
	GROUP_ID,
	PERIOD_TYPE,
} from '@/shared/constants/url-query/analytic-query';

const paperSelectItems = [
	{
		label: 'Кол-во',
		value: 'count',
	},
	{
		label: 'Процент',
		value: 'percentage',
	},
];

const meterSelectItems = [
	{
		value: 'all',
		label: 'Все',
	},
	{
		value: 'received',
		label: 'Считанные',
	},
	{
		value: 'notReceived',
		label: 'Не считанные',
	},
];

const RingProgressColor: Record<string, string> = {
	received: '#47B81F',
	notReceived: '#FF705D',
};

export const AllMeters: TReactFC = () => {
	const { meterType } = useParams();
	const isMobile = useMediaQuery('(max-width: 768px)');
	const [paperSelectValue, setPaperSelectValue] = useState<string>('count');
	const [meterSelectValue, setMeterSelectValue] = useState<string>('all');

	const [periodType] = useQueryState(PERIOD_TYPE, {
		defaultValue: 'week',
	});
	const [groupBy] = useQueryState(GROUP_BY, {
		defaultValue: 'meter',
	});

	const [groupId] = useQueryState(GROUP_ID, {
		defaultValue: 'all',
	});

	const { data: allMeters, isLoading } = useQuery({
		queryKey: [
			'all-meters-analytic-data',
			meterType,
			periodType,
			groupBy,
			groupId,
		],
		queryFn: () =>
			getAllMeters({
				type: meterType as string,
				periodType,
				...(groupBy === 'group' ? { groupId } : {}),
			}),
	});

	const pieData = [
		{
			name: 'Получено',
			value: allMeters?.received ?? 0,
			color: RingProgressColor.received,
		},
		{
			name: 'Не получено',
			value: allMeters?.notReceived ?? 0,
			color: RingProgressColor.notReceived,
		},
	];

	return (
		<Grid columns={12} mb="md">
			<Grid.Col
				span={{
					base: 12,
					md: 4,
					lg: 4,
					xl: 4,
				}}
			>
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.4, delay: 0.1 }}
					style={{
						height: '100%',
					}}
				>
					<Paper
						style={{
							borderRadius: 16,
							padding: '20px',
							background:
								'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(249,250,251,0.95) 100%)',
							boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
							border: '1px solid var(--mantine-color-gray-2)',
							height: '100%',
							position: 'relative',
						}}
					>
						{isLoading ? (
							<Stack gap="md">
								<Group justify="space-between">
									<Skeleton height={24} width="60%" />
									<Skeleton height={28} width={80} />
								</Group>
								<Skeleton
									height={160}
									width={160}
									circle
									style={{ margin: '0 auto' }}
								/>
								<Skeleton height={1} />
								<Group justify="space-between">
									<Skeleton height={16} width="40%" />
									<Skeleton height={16} width="40%" />
								</Group>
							</Stack>
						) : (
							<>
								<Group mb={16} justify="space-between" align="flex-start">
									<Group gap="sm">
										<ThemeIcon
											variant="gradient"
											gradient={{ from: '#f093fb', to: '#f5576c' }}
											size={40}
											radius="md"
										>
											<IconChartDonut3 size={22} />
										</ThemeIcon>
										<div>
											<Text c="gray.9" fz={18} fw={700}>
												{meterType === 'gas' || meterType === 'water'
													? 'Кол-во приборов'
													: 'Кол-во счетчиков'}
											</Text>
											<Text fz={11} c="dimmed">
												Статистика опроса
											</Text>
										</div>
									</Group>
									<Select
										size="xs"
										w={isMobile ? '100%' : 100}
										data={paperSelectItems}
										value={paperSelectValue}
										onChange={(value) => value && setPaperSelectValue(value)}
									/>
								</Group>

								<Group justify="space-between" mb={16}>
									<Badge
										variant="light"
										color="green"
										size="md"
										radius="sm"
										leftSection={
											<Box
												style={{
													width: 8,
													height: 8,
													borderRadius: '50%',
													backgroundColor: RingProgressColor.received,
												}}
											/>
										}
									>
										{meterType === 'gas' || meterType === 'water'
											? 'В сети'
											: 'Считанные'}
									</Badge>
									<Badge
										variant="light"
										color="red"
										size="md"
										radius="sm"
										leftSection={
											<Box
												style={{
													width: 8,
													height: 8,
													borderRadius: '50%',
													backgroundColor: RingProgressColor.notReceived,
												}}
											/>
										}
									>
										{meterType === 'gas' || meterType === 'water'
											? 'Не в сети'
											: 'Не считанные'}
									</Badge>
								</Group>

								<Text
									fw={700}
									fz={24}
									c="gray.9"
									style={{
										position: 'absolute',
										top: isMobile ? '60%' : '48%',
										left: '50%',
										transform: isMobile
											? 'translate(-50%, -50%)'
											: 'translate(-50%, -48%)',
										textShadow: '0 2px 4px rgba(0,0,0,0.1)',
									}}
								>
									{allMeters?.total}
								</Text>
								<Stack
									align="center"
									justify="center"
									style={{ marginTop: 20, marginBottom: 24 }}
								>
									<DonutChart size={160} thickness={24} data={pieData} />
								</Stack>

								<Divider mb={12} />
								<Group justify="space-between">
									<Group gap={8}>
										<Box
											style={{
												width: 10,
												height: 10,
												borderRadius: '50%',
												backgroundColor: RingProgressColor.received,
												boxShadow: `0 0 8px ${RingProgressColor.received}`,
											}}
										/>
										<Text fz={14} c="gray.8" fw={600}>
											{paperSelectValue === 'percentage'
												? `${allMeters?.percentageReceived}%`
												: allMeters?.received?.toLocaleString()}
										</Text>
									</Group>
									<Group gap={8}>
										<Box
											style={{
												width: 10,
												height: 10,
												borderRadius: '50%',
												backgroundColor: RingProgressColor.notReceived,
												boxShadow: `0 0 8px ${RingProgressColor.notReceived}`,
											}}
										/>
										<Text fz={14} c="gray.8" fw={600}>
											{paperSelectValue === 'percentage'
												? `${allMeters?.percentageNotReceived}%`
												: allMeters?.notReceived?.toLocaleString()}
										</Text>
									</Group>
								</Group>
							</>
						)}
					</Paper>
				</motion.div>
			</Grid.Col>
			<Grid.Col
				span={{
					base: 12,
					md: 8,
					lg: 8,
					xl: 8,
				}}
			>
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.4, delay: 0.2 }}
				>
					<Paper
						style={{
							borderRadius: 16,
							padding: '20px',
							background:
								'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(249,250,251,0.95) 100%)',
							boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
							border: '1px solid var(--mantine-color-gray-2)',
							height: '100%',
							position: 'relative',
						}}
					>
						{isLoading ? (
							<Stack gap="md">
								<Group justify="space-between">
									<Skeleton height={24} width="50%" />
									<Skeleton height={28} width={120} />
								</Group>
								<Skeleton height={16} width="40%" mb="md" />
								{[1, 2, 3, 4].map((i) => (
									<Group key={i} gap="md">
										<Skeleton height={16} width={60} />
										<Skeleton height={15} style={{ flex: 1 }} />
										<Skeleton height={16} width={40} />
									</Group>
								))}
							</Stack>
						) : (
							<>
								<Group mb={16} justify="space-between" align="flex-start">
									<Group gap="sm">
										<ThemeIcon
											variant="gradient"
											gradient={{ from: '#fa709a', to: '#fee140' }}
											size={40}
											radius="md"
										>
											<IconDeviceMobileMessage size={22} />
										</ThemeIcon>
										<div>
											<Text c="gray.9" fz={18} fw={700}>
												Приборы учета
											</Text>
											<Text fz={11} c="dimmed">
												Все приборы учета
											</Text>
										</div>
									</Group>
									<Select
										size="xs"
										w={isMobile ? '100%' : 130}
										data={meterSelectItems}
										value={meterSelectValue}
										onChange={(value) => value && setMeterSelectValue(value)}
									/>
								</Group>

								<Stack gap={14}>
									{allMeters?.meterTypes.map((meterType, index) => (
										<motion.div
											key={meterType.meterType}
											initial={{ opacity: 0, x: -20 }}
											animate={{ opacity: 1, x: 0 }}
											transition={{ duration: 0.3, delay: index * 0.1 }}
										>
											{isMobile ? (
												<Stack gap={4}>
													<Badge
														variant="light"
														color="gray"
														size="md"
														radius="sm"
													>
														{meterType.meterType.toUpperCase()}
													</Badge>
													<Grid columns={15}>
														<Grid.Col
															span={12}
															style={{
																alignSelf: 'center',
															}}
														>
															<Progress.Root
																size={isMobile ? 12 : 18}
																radius={isMobile ? 'sm' : 'md'}
																style={{ cursor: 'pointer' }}
															>
																{(meterSelectValue === 'all'
																	? [
																			{
																				value:
																					(meterType.received * 100) /
																					meterType.total,
																				color: RingProgressColor.received,
																				label: `${meterType.received}`,
																				tooltip: `Получено: ${meterType.received}`,
																			},
																			{
																				value:
																					(meterType.notReceived * 100) /
																					meterType.total,
																				color: RingProgressColor.notReceived,
																				label: `${meterType.notReceived}`,
																				tooltip: `Не получено: ${meterType.notReceived}`,
																			},
																		]
																	: meterSelectValue === 'received'
																		? [
																				{
																					value:
																						(meterType.received * 100) /
																						meterType.total,
																					color: RingProgressColor.received,
																					label: `${meterType.received}`,
																					tooltip: `Получено: ${meterType.received}`,
																				},
																			]
																		: [
																				{
																					value:
																						(meterType.notReceived * 100) /
																						meterType.total,
																					color: RingProgressColor.notReceived,
																					label: `${meterType.notReceived}`,
																					tooltip: `Не получено: ${meterType.notReceived}`,
																				},
																			]
																).map((section, index) => (
																	<Tooltip
																		key={index}
																		label={section.tooltip}
																		withArrow
																	>
																		<Progress.Section
																			value={section.value}
																			color={section.color}
																		>
																			<Progress.Label
																				style={{ fontSize: isMobile ? 9 : 11 }}
																			>
																				{section.label}
																			</Progress.Label>
																		</Progress.Section>
																	</Tooltip>
																))}
															</Progress.Root>
														</Grid.Col>
														<Grid.Col
															span={3}
															style={{
																alignSelf: 'center',
															}}
														>
															<Text fz={isMobile ? 12 : 14} c="gray.8" fw={700}>
																{meterSelectValue === 'all'
																	? meterType.total
																	: meterSelectValue === 'received'
																		? meterType.received
																		: meterType.notReceived}
															</Text>
														</Grid.Col>
													</Grid>
												</Stack>
											) : (
												<Grid columns={15}>
													<Grid.Col
														span={3}
														style={{
															alignSelf: 'center',
														}}
													>
														<Badge
															variant="light"
															color="gray"
															size="md"
															radius="sm"
														>
															{meterType.meterType.toUpperCase()}
														</Badge>
													</Grid.Col>
													<Grid.Col
														span={10}
														style={{
															alignSelf: 'center',
														}}
													>
														<Progress.Root
															size={isMobile ? 12 : 18}
															radius={isMobile ? 'sm' : 'md'}
															style={{ cursor: 'pointer' }}
														>
															{(meterSelectValue === 'all'
																? [
																		{
																			value:
																				(meterType.received * 100) /
																				meterType.total,
																			color: RingProgressColor.received,
																			label: `${meterType.received}`,
																			tooltip: `Получено: ${meterType.received}`,
																		},
																		{
																			value:
																				(meterType.notReceived * 100) /
																				meterType.total,
																			color: RingProgressColor.notReceived,
																			label: `${meterType.notReceived}`,
																			tooltip: `Не получено: ${meterType.notReceived}`,
																		},
																	]
																: meterSelectValue === 'received'
																	? [
																			{
																				value:
																					(meterType.received * 100) /
																					meterType.total,
																				color: RingProgressColor.received,
																				label: `${meterType.received}`,
																				tooltip: `Получено: ${meterType.received}`,
																			},
																		]
																	: [
																			{
																				value:
																					(meterType.notReceived * 100) /
																					meterType.total,
																				color: RingProgressColor.notReceived,
																				label: `${meterType.notReceived}`,
																				tooltip: `Не получено: ${meterType.notReceived}`,
																			},
																		]
															).map((section, index) => (
																<Tooltip
																	key={index}
																	label={section.tooltip}
																	withArrow
																>
																	<Progress.Section
																		value={section.value}
																		color={section.color}
																	>
																		<Progress.Label
																			style={{ fontSize: isMobile ? 9 : 11 }}
																		>
																			{section.label}
																		</Progress.Label>
																	</Progress.Section>
																</Tooltip>
															))}
														</Progress.Root>
													</Grid.Col>
													<Grid.Col
														span={2}
														style={{
															alignSelf: 'center',
														}}
													>
														<Text fz={isMobile ? 12 : 14} c="gray.8" fw={700}>
															{meterSelectValue === 'all'
																? meterType.total
																: meterSelectValue === 'received'
																	? meterType.received
																	: meterType.notReceived}
														</Text>
													</Grid.Col>
												</Grid>
											)}
										</motion.div>
									))}
								</Stack>
							</>
						)}
					</Paper>
				</motion.div>
			</Grid.Col>
		</Grid>
	);
};
