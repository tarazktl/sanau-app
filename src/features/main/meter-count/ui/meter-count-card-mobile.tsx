import { DonutChart } from '@mantine/charts';
import {
	Card,
	Divider,
	Grid,
	Group,
	Stack,
	Text,
	ThemeIcon,
} from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { IconCircleCheck, IconCircleX } from '@tabler/icons-react';

import { JSX, useMemo } from 'react';

import { IDashboarMeter } from '@/entities/service/types/main-counts';

import { TReactFC } from '@/shared';
import { GasMeterIcon } from '@/shared/components/icons/GasMeterIcon';
import { PowerMeterIcon } from '@/shared/components/icons/PowerMeterIcon';
import { WarmMeterIcon } from '@/shared/components/icons/WarmMeterIcon';
import { WaterMeterIcon } from '@/shared/components/icons/WaterMeterIcon';

type IPowerCardItemProps = {
	active: number;
	inactive: number;
	deleted: number;
	commonType: 'electric' | 'water' | 'gas' | 'warm' | (string & {});
	total: number;
	isActive: boolean;
	totalCount: IDashboarMeter[];
};

const name: Record<string, string> = {
	electric: 'ПУ Электроэнергии',
	water: 'ПУ Воды',
	gas: 'ПУ Газа',
	warm: 'ПУ Тепла',
};

const RingProgressColor: Record<'active' | 'inactive' | 'deleted', string> = {
	active: 'green',
	inactive: 'orange',
	deleted: 'gray.3',
};

const RUS_LABEL: Record<'electric' | 'water' | 'gas' | 'warm', string> = {
	electric: 'Электроэнергия',
	water: 'Вода',
	gas: 'Газ',
	warm: 'Теплоэнергия',
};

const RUS_STATUS: Record<'active' | 'inactive' | 'deleted', string> = {
	active: 'Активные',
	inactive: 'Неактивные',
	deleted: 'Заблокированные',
};

type Slice = { name: string; value: number; color: string };

export const MeterCountCardMobile: TReactFC<IPowerCardItemProps> = ({
	active,
	inactive,
	deleted,
	commonType,
	total,
	isActive,
	totalCount,
}) => {
	const isMobile = useMediaQuery('(max-width: 48em)');

	const icon: Record<string, JSX.Element> = {
		electric: <PowerMeterIcon size={34} />,
		water: <WaterMeterIcon size={34} />,
		gas: <GasMeterIcon size={34} />,
		warm: <WarmMeterIcon size={34} />,
	};

	const transformed = useMemo(() => {
		// { electric: [{label:'active',count:N}, ...], water: [...], ... }
		return totalCount.reduce<Record<string, { label: any; count: number }[]>>(
			(acc, item) => {
				const { commonType, total: _t, ...rest } = item;
				acc[commonType] = Object.entries(rest)
					.filter(([k]) => k !== 'total')
					.map(([label, count]) => ({ label, count: Number(count) || 0 }));
				return acc;
			},
			{}
		);
	}, [totalCount]);

	const chartsOrder: Array<'electric' | 'water' | 'gas' | 'warm'> = [
		'electric',
		'water',
		'gas',
		'warm',
	];

	const toSlices = (key: 'electric' | 'water' | 'gas' | 'warm'): Slice[] =>
		(transformed[key] ?? [])
			.filter((it) => ['active', 'inactive', 'deleted'].includes(it.label))
			.map((it) => ({
				name: RUS_STATUS[it.label as keyof typeof RUS_STATUS],
				value: it.count,
				color: RingProgressColor[it.label as keyof typeof RingProgressColor],
			}));

	return (
		<Card
			radius="lg"
			p={{ base: 'sm', sm: 'md' }}
			withBorder
			style={{ boxShadow: '0px 0px 10px 0px rgba(0,0,0,0.06)' }}
		>
			<Stack gap={8} align="stretch">
				<Group justify="space-between" wrap="nowrap" gap="xs">
					<Group gap="xs" wrap="nowrap">
						<ThemeIcon
							size={28}
							radius="md"
							variant="light"
							color="gray"
							styles={{ root: { display: 'grid', placeItems: 'center' } }}
						>
							{/* ваши svg уже красятся сами; ThemeIcon — лишь подложка */}
							{icon[commonType] ?? <PowerMeterIcon size={isMobile ? 28 : 34} />}
						</ThemeIcon>
						<Text fz={{ base: 'md', sm: 'md' }} fw={600} lineClamp={1}>
							{name[commonType] ?? 'ПУ'}
						</Text>
					</Group>

					{isActive ? (
						<IconCircleCheck size={20} color="var(--mantine-color-green-6)" />
					) : (
						<IconCircleX size={20} color="var(--mantine-color-gray-5)" />
					)}
				</Group>

				<Text
					fw={700}
					fz={{ base: 'lg', sm: 'xl' }}
					ta="left"
					style={{ letterSpacing: 0.2 }}
				>
					{total}
				</Text>
			</Stack>

			<Divider my={{ base: 8, sm: 10 }} />
			<Grid>
				<Grid.Col span={6}>
					<Stack gap={6}>
						<Group justify="space-between">
							<Text fz={{ base: 'xs', sm: 'sm' }} c="dimmed">
								Активные
							</Text>
							<Text fz={{ base: 'xs', sm: 'sm' }} c="green">
								{active}
							</Text>
						</Group>
						<Group justify="space-between">
							<Text fz={{ base: 'xs', sm: 'sm' }} c="dimmed">
								Неактивные
							</Text>
							<Text fz={{ base: 'xs', sm: 'sm' }} c="gray">
								{inactive}
							</Text>
						</Group>
						<Group justify="space-between">
							<Text fz={{ base: 'xs', sm: 'sm' }} c="dimmed">
								Заблокированные
							</Text>
							<Text fz={{ base: 'xs', sm: 'sm' }} c="red">
								{deleted}
							</Text>
						</Group>
					</Stack>
				</Grid.Col>
				<Grid.Col
					span={6}
					style={{
						display: 'flex',
						justifyContent: 'center',
						alignItems: 'center',
					}}
				>
					<DonutChart
						// компактный размер на мобилке
						size={80}
						thickness={13}
						paddingAngle={4}
						//chartLabel={RUS_LABEL[commonType as keyof typeof RUS_LABEL]}
						data={toSlices(commonType as 'electric' | 'water' | 'gas' | 'warm')}
					/>
				</Grid.Col>
			</Grid>
		</Card>
	);
};
