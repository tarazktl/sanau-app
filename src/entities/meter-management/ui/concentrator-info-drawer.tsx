import {
	ActionIcon,
	Button,
	Center,
	Divider,
	Drawer,
	Fieldset,
	Group,
	Loader,
	Stack,
	Text,
	Title,
} from '@mantine/core';
import { IconCircleX, IconPencil } from '@tabler/icons-react';
import { IconCircleCheck } from '@tabler/icons-react';
import { useQuery } from '@tanstack/react-query';
import { useQueryState } from 'nuqs';
import { P, match } from 'ts-pattern';

import { useCallback } from 'react';

import { openAppModal } from '@/features/modal/open-app-modal';

import {
	getConcentratorInfoTableData,
	getGroupById,
} from '@/entities/configuration/api/configuration-api';

import {
	DEVICE_TYPE,
	IconEdit,
	StyledDataTable,
	formatDateWithTime,
} from '@/shared';
import { MODAL_ID_UPDATE_FREQUENCY } from '@/shared/global-id/modal-id.constants';
import { TReactFC } from '@/shared/types/react';

import { getFrequency } from '../api/device-meter-api';
import { useFolderStructureTreeStore } from '../lib/config-structure-tree';
import { WeekDayType } from '../types/contentrator.type';

interface IConcentratorInfoDrawerProps {}

const WEEK_DAYS_OPTIONS: { value: WeekDayType; label: string }[] = [
	{ value: 'MONDAY', label: 'Понедельник' },
	{ value: 'TUESDAY', label: 'Вторник' },
	{ value: 'WEDNESDAY', label: 'Среда' },
	{ value: 'THURSDAY', label: 'Четверг' },
	{ value: 'FRIDAY', label: 'Пятница' },
	{ value: 'SATURDAY', label: 'Суббота' },
	{ value: 'SUNDAY', label: 'Воскресенье' },
];

export const ConcentratorInfoDrawer: TReactFC = () => {
	const [deviceType, setDeviceType] = useQueryState(DEVICE_TYPE, {
		defaultValue: '',
	});

	const {
		openedConcentratorInfoDrawer,
		closeConcentratorInfoDrawer,
		openedConcentratorInfoDrawerId,
	} = useFolderStructureTreeStore();

	const { data: info, isLoading } = useQuery({
		queryKey: ['concentrator-info', openedConcentratorInfoDrawerId, deviceType],
		queryFn: () =>
			getConcentratorInfoTableData({
				id: openedConcentratorInfoDrawerId ?? '',
				deviceType,
			}),
		select: (data) => {
			return data.map((item, index) => ({
				title: item.title,
				value:
					item.title.includes('updated_at') || item.title.includes('created_at')
						? formatDateWithTime(item.value)
						: item.value,
				id: `concentrator-info-drawer-${index}`,
				key: `concentrator-info-drawer-${index}`,
			}));
		},
		enabled: !!openedConcentratorInfoDrawerId,
	});

	const { data: frequency } = useQuery({
		queryKey: ['frequency', openedConcentratorInfoDrawerId],
		queryFn: () => getFrequency({ id: openedConcentratorInfoDrawerId ?? '' }),
	});

	const openFrequencyModal = useCallback(() => {
		openAppModal(MODAL_ID_UPDATE_FREQUENCY, {
			title: 'Изменить частоту',
			innerProps: { id: openedConcentratorInfoDrawerId ?? '' },
		});
	}, [openedConcentratorInfoDrawerId]);

	return (
		<Drawer
			opened={openedConcentratorInfoDrawer}
			onClose={closeConcentratorInfoDrawer}
			title={<Title order={4}>Информация о концентраторе</Title>}
			size="lg"
			position="right"
		>
			{match({
				isLoading: isLoading as boolean,
				info,
			})
				.with({ isLoading: true }, () => (
					<Center>
						<Loader />
					</Center>
				))
				.with({ info: P.nullish }, () => (
					<Center>
						<Text>Информация не найдена</Text>
					</Center>
				))
				.otherwise(() => (
					<>
						<Fieldset
							legend={
								<Group gap="xs">
									<Text fw={600}>Частота синхронизации данных</Text>
									<ActionIcon variant="light" onClick={openFrequencyModal}>
										<IconPencil size={16} />
									</ActionIcon>
								</Group>
							}
							mb="md"
						>
							<Text>Частота: {frequency?.frequencyReading}</Text>
							<Text>
								Дни синхронизации:{' '}
								{frequency?.frequencySynchronization
									.map(
										(item) =>
											WEEK_DAYS_OPTIONS.find((option) => option.value === item)
												?.label
									)
									.join(', ') ?? ''}
							</Text>
						</Fieldset>

						<StyledDataTable
							highlightOnHover
							withBorder
							style={{
								height: `calc(100vh - 230px)`,
							}}
							withColumnBorders
							columns={[
								{ title: 'Поле', accessor: 'title' },
								{
									title: 'Значение',
									accessor: 'value',
									render: ({ value }) => {
										if (value === true) {
											return <IconCircleCheck size={18} color="green" />;
										}

										if (value === false) {
											return <IconCircleX size={18} color="red" />;
										}

										return <Text size="xs">{value}</Text>;
									},
								},
							]}
							records={
								info?.map(
									(item: {
										title: string;
										value: string;
										id: string;
										key: string;
									}) => ({
										title: item.title,
										value: item.value,
										id: item.id,
										key: item.key,
									})
								) ?? []
							}
						/>
					</>
				))}
		</Drawer>
	);
};
