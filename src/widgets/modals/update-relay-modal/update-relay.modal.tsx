import { Box, Button, Group, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { ContextModalProps } from '@mantine/modals';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { parseAsInteger, parseAsString, useQueryStates } from 'nuqs';

import { confirmRelayUpdateAction } from '@/entities/rele/api/rele-api';

import {
	TElectricDeviceType,
	showErrorNotification,
	showLoadingNotification,
	showSuccessNotification,
} from '@/shared';
import {
	MODAL_ID_ADD_ATTACHMENT,
	MODAL_ID_BILLING,
	MODAL_ID_CONFIG_SETTINGS,
	MODAL_ID_RELAY_UPDATE,
} from '@/shared/global-id/modal-id.constants';

export interface RelayUpdateProps {
	onClose?: () => void;
}

export type RelayUpdateModalProps = {
	id: string;
	deviceType: string;
	type: 'relayOn' | 'relayOff';
};
function RelayUpdateModalComponent({
	context,
	id: modalId,
	innerProps: { deviceType, id, type },
}: ContextModalProps<RelayUpdateModalProps>) {
	const closeModal = () => context.closeModal(modalId);
	const [queryParams, setQueryParams] = useQueryStates({
		activeSelectedMeterId: parseAsString,
		meterEventPage: parseAsInteger.withDefault(0),
	});
	const onClose = () => {
		closeModal();
	};

	const queryClient = useQueryClient();

	const { mutate: updateRelay, isPending: isUpdating } = useMutation({
		mutationFn: confirmRelayUpdateAction,
		onSuccess: () => {
			closeModal();
			showSuccessNotification({
				updateId: 'update-relay',
				notificationProps: {
					title: 'Обновление реле',
					message: 'Успешно обновлено',
				},
			});
			queryClient.invalidateQueries({
				queryKey: ['rele-switch', id],
			});
			queryClient.invalidateQueries({
				queryKey: ['meter-event', ...Object.values(queryParams)],
			});
		},
		onError: (error) => {
			showErrorNotification({
				updateId: 'update-relay',
				notificationProps: {
					title: 'Обновление реле',
					message: error.message ?? 'Ошибка при обновлении реле',
				},
			});
		},
	});

	const form = useForm({
		initialValues: {
			password: '',
		},
	});

	const handleSubmit = form.onSubmit((values) => {
		showLoadingNotification({
			notificationProps: {
				id: 'update-relay',
				title: 'Обновление реле',
				message: 'Пожалуйста, подождите...',
			},
		});

		updateRelay({ id, type, password: values.password, deviceType });
	});

	return (
		<form onSubmit={handleSubmit}>
			<TextInput
				mb="lg"
				label="Пароль"
				placeholder="Введите пароль"
				{...form.getInputProps('password')}
			/>
			<Group justify="end" mt="md">
				<Button type="submit" loading={isUpdating} disabled={isUpdating}>
					{isUpdating ? 'Обновление...' : 'Потвердить'}
				</Button>
			</Group>
		</form>
	);
}

export const RelayUpdateModal = {
	id: MODAL_ID_RELAY_UPDATE,
	Component: RelayUpdateModalComponent,
} as const;
