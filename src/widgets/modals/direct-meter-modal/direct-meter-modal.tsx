import { Button, Group, Select, Stack, TextInput } from '@mantine/core';
import { useForm, zodResolver } from '@mantine/form';
import { ContextModalProps } from '@mantine/modals';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';

import {
	type DirectMeterPeriodType,
	createDirectMeter,
} from '@/entities/meter-management/api/device-meter-api';

import {
	TReactFC,
	showErrorNotification,
	showLoadingNotification,
	showSuccessNotification,
} from '@/shared';
import { MODAL_ID_DIRECT_METER } from '@/shared/global-id/modal-id.constants';

export type DirectMeterModalProps = {
	formProps?: {
		concentratorId: string;
		deviceTypeCode: string;
	};
};

const periodTypeOptions = [
	{ value: 'legacy', label: 'До 2013 (legacy)' },
	{ value: 'modern', label: 'После 2013 (modern)' },
];

const directMeterFormZodSchema = z.object({
	serialNumber: z.string().min(1, 'Введите серийный номер'),
	periodType: z.enum(['legacy', 'modern'], {
		required_error: 'Выберите период производства',
	}),
});

function DirectMeterModalComponent({
	context,
	id: modalId,
	innerProps,
}: ContextModalProps<DirectMeterModalProps>) {
	const closeModal = () => context.closeModal(modalId);

	if (!innerProps.formProps) {
		return null;
	}

	return (
		<DirectMeterModalForm
			onClose={closeModal}
			formProps={innerProps.formProps}
		/>
	);
}

const DirectMeterModalForm: TReactFC<{
	formProps: {
		concentratorId: string;
		deviceTypeCode: string;
	};
	onClose: () => void;
}> = ({ formProps, onClose }) => {
	const form = useForm({
		initialValues: {
			serialNumber: '',
			periodType: 'legacy' as DirectMeterPeriodType,
		},
		validate: zodResolver(directMeterFormZodSchema),
	});

	const queryClient = useQueryClient();

	const { mutateAsync: createDirectMeterMut, isPending } = useMutation({
		mutationKey: ['CreateDirectMeter'],
		mutationFn: createDirectMeter,
		onSuccess: () => {
			showSuccessNotification({
				updateId: 'direct-meter',
				notificationProps: {
					title: 'Счетчик добавлен',
				},
			});
			queryClient.invalidateQueries({ queryKey: ['meter-table-data'] });
			onClose();
		},
		onError: (error) => {
			showErrorNotification({
				updateId: 'direct-meter',
				notificationProps: {
					title: 'Ошибка',
					message: error.message ?? 'Не удалось добавить счетчик',
				},
			});
		},
	});

	const handleSubmit = form.onSubmit(async (values) => {
		showLoadingNotification({
			notificationProps: {
				id: 'direct-meter',
				title: 'Добавление счетчика',
				message: 'Пожалуйста, подождите...',
			},
		});

		await createDirectMeterMut({
			deviceTypeCode: formProps.deviceTypeCode,
			concentratorId: formProps.concentratorId,
			serialNumber: values.serialNumber.trim(),
			periodType: values.periodType,
		});
	});

	return (
		<form onSubmit={handleSubmit}>
			<Stack gap="xs">
				<TextInput
					label="Серийный номер"
					placeholder="Введите серийный номер"
					required
					{...form.getInputProps('serialNumber')}
				/>
				<Select
					label="Период производства"
					placeholder="Выберите период"
					required
					data={periodTypeOptions}
					{...form.getInputProps('periodType')}
				/>
			</Stack>
			<Group justify="flex-end" mt="md">
				<Button type="button" variant="default" onClick={onClose}>
					Отменить
				</Button>
				<Button type="submit" loading={isPending}>
					Добавить
				</Button>
			</Group>
		</form>
	);
};

export const DirectMeterModal = {
	id: MODAL_ID_DIRECT_METER,
	Component: DirectMeterModalComponent,
} as const;
