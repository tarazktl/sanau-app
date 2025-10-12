import {
	Center,
	Divider,
	Drawer,
	Group,
	Loader,
	Stack,
	Text,
	Title,
} from '@mantine/core';
import { IconCircleCheck, IconCircleX } from '@tabler/icons-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useQueryState } from 'nuqs';
import { P, match } from 'ts-pattern';

import {
	getMeter,
	updateFrequencyReading,
	updateFrequencySynchronization,
} from '@/entities/meter-management/api/device-meter-api';

import {
	DEVICE_TYPE,
	StyledDataTable,
	formatDateWithTime,
	showErrorNotification,
	showLoadingNotification,
	showSuccessNotification,
} from '@/shared';
import { TReactFC } from '@/shared/types/react';

import { useMeterStore } from '../lib/meter-store';

export const MeterInfoDrawer: TReactFC = () => {
	const [deviceType, setDeviceType] = useQueryState(DEVICE_TYPE, {
		defaultValue: '',
	});

	const queryClient = useQueryClient();

	const {
		openedMeterInfoDrawer,
		openedMeterInfoDrawerId,
		setOpenedMeterInfoDrawer,
		setOpenedMeterInfoDrawerId,
	} = useMeterStore();

	const { data: info, isLoading } = useQuery({
		queryKey: ['Meter-info', openedMeterInfoDrawerId, deviceType],
		queryFn: () =>
			getMeter({
				id: openedMeterInfoDrawerId ?? '',
				deviceTypeCode: deviceType ?? '',
			}),
		select: (data) => {
			return data.map((item, index) => ({
				title: item.title,
				id: `meter-info-drawer-${index}`,
				key: `meter-info-drawer-${index}`,
				value:
					item.title.includes('updated_at') || item.title.includes('created_at')
						? formatDateWithTime(item.value)
						: item.value,
			}));
		},
		enabled: !!openedMeterInfoDrawerId,
	});

	const { mutate: updateFrequencyReadingMutate } = useMutation({
		mutationFn: updateFrequencyReading,
		onSuccess: () => {
			showSuccessNotification({
				updateId: 'update-frequency-reading',
				notificationProps: {
					title: 'Частота чтения изменена',
				},
			});
		},
		onError: (error) => {
			showErrorNotification({
				updateId: 'update-frequency-reading',
				notificationProps: {
					title: 'Ошибка при изменении частоты чтения',
					message: error.message ?? 'Не удалось изменить частоту чтения',
				},
			});
			queryClient.invalidateQueries({
				queryKey: ['Meter-info', openedMeterInfoDrawerId, deviceType],
			});
		},
	});

	const { mutate: updateFrequencySynchronizationMutate } = useMutation({
		mutationFn: updateFrequencySynchronization,
		onSuccess: () => {
			showSuccessNotification({
				updateId: 'update-frequency-synchronization',
				notificationProps: {
					title: 'Частота синхронизации изменена',
				},
			});
			queryClient.invalidateQueries({
				queryKey: ['Meter-info', openedMeterInfoDrawerId, deviceType],
			});
		},
		onError: (error) => {
			showErrorNotification({
				updateId: 'update-frequency-synchronization',
				notificationProps: {
					title: 'Ошибка при изменении частоты синхронизации',
					message: error.message ?? 'Не удалось изменить частоту синхронизации',
				},
			});
		},
	});

	const handleUpdateFrequencyReading = () => {
		showLoadingNotification({
			notificationProps: {
				id: 'update-frequency-reading',
				title: 'Изменение частоты чтения',
				message: 'Пожалуйста, подождите...',
			},
		});

		updateFrequencyReadingMutate({
			id: openedMeterInfoDrawerId ?? '',
			frequencyReading: 1,
		});
	};

	const handleUpdateFrequencySynchronization = () => {
		showLoadingNotification({
			notificationProps: {
				id: 'update-frequency-synchronization',
				title: 'Изменение частоты синхронизации',
				message: 'Пожалуйста, подождите...',
			},
		});
		updateFrequencySynchronizationMutate({
			id: openedMeterInfoDrawerId ?? '',
			frequencySynchronization: ['1'],
		});
	};

	return (
		<Drawer
			size="lg"
			position="right"
			title={`Информация о счетчике`}
			opened={openedMeterInfoDrawer}
			onClose={() => setOpenedMeterInfoDrawer(false)}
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
						<StyledDataTable
							highlightOnHover
							withBorder
							style={{
								height: `calc(100vh - 90px)`,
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
