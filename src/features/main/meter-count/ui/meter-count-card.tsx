import { Box, Group, ThemeIcon } from '@mantine/core';
import { Divider } from '@mantine/core';
import { Card, Text } from '@mantine/core';
import { Stack } from '@mantine/core';
import { IconCircleX } from '@tabler/icons-react';
import { IconCircleCheck } from '@tabler/icons-react';

import { JSX } from 'react';

import { CustomBadge, TReactFC } from '@/shared';
import { GasMeterIcon } from '@/shared/components/icons/GasMeterIcon';
import { PowerMeterIcon } from '@/shared/components/icons/PowerMeterIcon';
import { WarmMeterIcon } from '@/shared/components/icons/WarmMeterIcon';
import { WaterMeterIcon } from '@/shared/components/icons/WaterMeterIcon';

type IPowerCardItemProps = {
	active: number;
	inactive: number;
	deleted: number;
	commonType: string;
	total: number;
	isActive: boolean;
};

const name = {
	electric: 'ПУ Электроэнергии',
	water: 'ПУ Воды',
	gas: 'ПУ Газа',
	warm: 'ПУ Тепла',
} as Record<string, string>;

const icon = {
	electric: <PowerMeterIcon />,
	water: <WaterMeterIcon />,
	gas: <GasMeterIcon />,
	warm: <WarmMeterIcon />,
} as Record<string, JSX.Element>;

export const MeterCountCard: TReactFC<IPowerCardItemProps> = ({
	active,
	inactive,
	deleted,
	commonType,
	total,
	isActive,
}) => {
	return (
		<Card
			style={{
				boxShadow: '0px 0px 10px 0px rgba(0,0,0,0.1)',
				position: 'relative',
			}}
		>
			<Box
				style={{
					position: 'absolute',
					top: 10,
					right: 10,
				}}
			>
				<CustomBadge
					label={isActive ? 'Включено' : 'Отключено'}
					color={isActive ? '#CCF4B8' : '#FFE8E4'}
					boxColor={isActive ? '#58A337' : '#FF4243'}
				/>
			</Box>

			<Stack align="center">
				{icon[commonType]}
				<Group gap="xs">
					<Text>{name[commonType]}</Text>
					{isActive ? (
						<IconCircleCheck color="green" />
					) : (
						<IconCircleCheck color="gray" />
					)}
				</Group>

				<Text fw={500}>{total}</Text>
			</Stack>
			<Divider mb={10} mt={10} />
			<Stack>
				<Group justify="space-between">
					<Text fz="sm">Активные</Text>
					<Text fz="sm" c={'green'}>
						{active}
					</Text>
				</Group>
				<Group justify="space-between">
					<Text fz="sm">Неактивные</Text>
					<Text fz="sm" c={'gray'}>
						{inactive}
					</Text>
				</Group>
				<Group justify="space-between">
					<Text fz="sm">Заблокированные</Text>
					<Text fz="sm" c={'red'}>
						{deleted}
					</Text>
				</Group>
			</Stack>
		</Card>
	);
};
