import {
	Button,
	Group,
	Loader,
	MultiSelect,
	NumberInput,
	Stack,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { ContextModalProps } from '@mantine/modals';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import React from 'react';

import {
	getFrequency,
	updateFrequency,
} from '@/entities/meter-management/api/device-meter-api';
import {
	UpdateFrequencyType,
	WeekDayType,
} from '@/entities/meter-management/types/contentrator.type';

import {
	showErrorNotification,
	showLoadingNotification,
	showSuccessNotification,
} from '@/shared';
import { MODAL_ID_UPDATE_FREQUENCY } from '@/shared/global-id/modal-id.constants';

// поправь путь под свой проект

// Пропсы, которые ты будешь передавать в openContextModal
export type FrequencyUpdateModalProps = {
	id: string; // id концентратара/частоты из твоего FrequencyType
};

const WEEK_DAYS_OPTIONS: { value: WeekDayType; label: string }[] = [
	{ value: 'MONDAY', label: 'Понедельник' },
	{ value: 'TUESDAY', label: 'Вторник' },
	{ value: 'WEDNESDAY', label: 'Среда' },
	{ value: 'THURSDAY', label: 'Четверг' },
	{ value: 'FRIDAY', label: 'Пятница' },
	{ value: 'SATURDAY', label: 'Суббота' },
	{ value: 'SUNDAY', label: 'Воскресенье' },
];

function FrequencyUpdateModalComponent({
	context,
	id: modalId,
	innerProps: { id },
}: ContextModalProps<FrequencyUpdateModalProps>) {
	const closeModal = () => context.closeModal(modalId);
	const queryClient = useQueryClient();

	// 1. Тянем текущие значения
	const { data, isLoading } = useQuery({
		queryKey: ['frequency', id],
		queryFn: () => getFrequency({ id }),
	});

	// 2. Форма
	const form = useForm<UpdateFrequencyType>({
		initialValues: {
			frequencyReading: data?.frequencyReading ?? 0,
			frequencySynchronization: data?.frequencySynchronization ?? [],
		},
	});

	// когда данные загрузились — проставляем в форму
	React.useEffect(() => {
		if (data) {
			form.setValues({
				frequencyReading: data.frequencyReading,
				frequencySynchronization: data.frequencySynchronization,
			});
		}
	}, [data]);

	// 3. Мутация на обновление
	const { mutate: mutateUpdate, isPending: isUpdating } = useMutation({
		mutationFn: ({ body }: { body: UpdateFrequencyType }) =>
			updateFrequency({ id, body }),
		onSuccess: () => {
			showSuccessNotification({
				updateId: 'update-frequency',
				notificationProps: {
					title: 'Обновление частоты',
					message: 'Настройки успешно обновлены',
				},
			});
			// инвалидируем текущую частоту (и при желании – список концентраторов и т.п.)
			queryClient.invalidateQueries({ queryKey: ['frequency', id] });
			closeModal();
		},
		onError: (error: any) => {
			showErrorNotification({
				updateId: 'update-frequency',
				notificationProps: {
					title: 'Обновление частоты',
					message: error?.message ?? 'Ошибка при обновлении частоты',
				},
			});
		},
	});

	const handleSubmit = form.onSubmit((values) => {
		showLoadingNotification({
			notificationProps: {
				id: 'update-frequency',
				title: 'Обновление частоты',
				message: 'Пожалуйста, подождите...',
			},
		});

		mutateUpdate({ body: values });
	});

	if (isLoading) {
		return (
			<Group justify="center" py="lg">
				<Loader size="sm" />
			</Group>
		);
	}

	return (
		<form onSubmit={handleSubmit}>
			<Stack gap="md">
				<NumberInput
					label="Частота опроса "
					placeholder="Введите число"
					hideControls
					min={1}
					{...form.getInputProps('frequencyReading')}
				/>

				<MultiSelect
					label="Дни синхронизации"
					placeholder="Выберите дни недели"
					data={WEEK_DAYS_OPTIONS}
					searchable
					clearable
					{...form.getInputProps('frequencySynchronization')}
				/>

				<Group justify="end" mt="md">
					<Button variant="default" onClick={closeModal}>
						Отмена
					</Button>
					<Button type="submit" loading={isUpdating} disabled={isUpdating}>
						{isUpdating ? 'Сохранение...' : 'Сохранить'}
					</Button>
				</Group>
			</Stack>
		</form>
	);
}

export const FrequencyUpdateModal = {
	id: MODAL_ID_UPDATE_FREQUENCY,
	Component: FrequencyUpdateModalComponent,
} as const;
