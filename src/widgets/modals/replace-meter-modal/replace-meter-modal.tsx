import { Box, Button, Select, Stack, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { ContextModalProps } from '@mantine/modals';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { replaceMeter } from '@/entities/meter-management/api/device-meter-api';

import {
	showErrorNotification,
	showLoadingNotification,
	showSuccessNotification,
} from '@/shared';
import { MODAL_ID_REPLACE_METER } from '@/shared/global-id/modal-id.constants';

export interface ReplaceMeterProps {
	meterId: string;
	folderId: string;
	deviceTypeCode: string;
	serialNumber?: string;
}

export type ReplaceMeterModalProps = {
	formProps?: ReplaceMeterProps;
};

function ReplaceMeterModalComponent({
	context,
	id: modalId,
	innerProps,
}: ContextModalProps<ReplaceMeterModalProps>) {
	const closeModal = () => context.closeModal(modalId);
	const { meterId, folderId, deviceTypeCode, serialNumber } =
		innerProps.formProps || {};

	const queryClient = useQueryClient();

	const form = useForm({
		initialValues: {
			newSerialNumber: '',
			periodType: 'modern' as 'legacy' | 'modern',
			phaseType: 'ONE_PHASE' as 'ONE_PHASE' | 'THREE_PHASE',
		},
		validate: {
			newSerialNumber: (value) =>
				value.trim().length === 0 ? 'Введите серийный номер' : null,
		},
	});

	const { mutate: replaceMeterMutation, isPending } = useMutation({
		mutationKey: ['replaceMeter'],
		mutationFn: replaceMeter,
		onSuccess: (data) => {
			showSuccessNotification({
				updateId: 'replace-meter',
				notificationProps: {
					title: 'Счетчик успешно заменен',
					message: `${data.oldSerial} -> ${data.newSerial}`,
				},
			});
			queryClient.invalidateQueries({
				queryKey: ['meter-table-data'],
			});
			closeModal();
		},
		onError: (error) => {
			showErrorNotification({
				updateId: 'replace-meter',
				notificationProps: {
					title: 'Ошибка при замене счетчика',
					message: error.message ?? 'Не удалось заменить счетчик',
				},
			});
		},
	});

	const handleSubmit = form.onSubmit((values) => {
		showLoadingNotification({
			notificationProps: {
				id: 'replace-meter',
				title: 'Замена счетчика',
				message: 'Пожалуйста, подождите...',
			},
		});

		replaceMeterMutation({
			folderId: folderId ?? '',
			meterId: meterId ?? '',
			newSerialNumber: values.newSerialNumber,
			periodType: values.periodType,
			phaseType: values.phaseType,
			deviceTypeCode: deviceTypeCode ?? 'uspd',
		});
	});

	return (
		<Box component="form" onSubmit={handleSubmit}>
			<Stack>
				{serialNumber && (
					<TextInput
						label="Текущий серийный номер"
						value={serialNumber}
						disabled
					/>
				)}
				<TextInput
					label="Новый серийный номер"
					placeholder="Введите серийный номер нового счетчика"
					{...form.getInputProps('newSerialNumber')}
				/>
				<Select
					label="Период производства"
					data={[
						{ value: 'modern', label: 'После 2013 (modern)' },
						{ value: 'legacy', label: 'До 2013 (legacy)' },
					]}
					{...form.getInputProps('periodType')}
				/>
				<Select
					label="Фазность"
					data={[
						{ value: 'ONE_PHASE', label: 'Однофазный' },
						{ value: 'THREE_PHASE', label: 'Трехфазный' },
					]}
					{...form.getInputProps('phaseType')}
				/>
				<Button fullWidth type="submit" loading={isPending}>
					Заменить
				</Button>
			</Stack>
		</Box>
	);
}

export const ReplaceMeterModal = {
	id: MODAL_ID_REPLACE_METER,
	Component: ReplaceMeterModalComponent,
} as const;
