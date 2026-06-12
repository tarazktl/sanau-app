'use client';

import { Button, Group, Paper } from '@mantine/core';
import { useMutation, useQuery } from '@tanstack/react-query';

import { useParams } from 'next/navigation';

import { OperatorGroupPermissionTree } from '@/features/operator-group-permission/operator-group-permission-tree';

import { AdminLayoutHeaderPortal } from '@/entities/admin-layout';
import { useTreeStore } from '@/entities/meter-structure/lib/use-tree-rc-store';
import {
	getOperatorById,
	updatePermission,
} from '@/entities/operator/api/operator-api';

import {
	HeaderTitle,
	MeterTypeTabs,
	showErrorNotification,
	showLoadingNotification,
	showSuccessNotification,
	useMeterTypeAccessGuard,
} from '@/shared';

export const OperatorGroupPermissionPanel = () => {
	const { checkedKeys } = useTreeStore();

	const { operatorId, meterType } = useParams<{
		operatorId: string;
		meterType: string;
	}>();

	useMeterTypeAccessGuard({
		path: `operators/${meterType}/group-permission`,
		finalPath: `operators/meterType/group-permission/${operatorId}`,
	});

	const { data: operator } = useQuery({
		queryKey: ['operator', operatorId],
		queryFn: () => getOperatorById(operatorId as string),
	});

	const { mutate: updatePermissionMutation } = useMutation({
		mutationFn: updatePermission,
		onSuccess: () => {
			showSuccessNotification({
				updateId: 'update-permission',
				notificationProps: {
					title: 'Обновление доступов к группам',
					message: 'Доступы к группам успешно обновлены',
				},
			});
		},
		onError: (error) => {
			showErrorNotification({
				updateId: 'update-permission',
				notificationProps: {
					title: 'Обновление доступов к группам',
					message: error.message ?? 'Неизвестная ошибка',
				},
			});
		},
	});

	const handleSave = () => {
		showLoadingNotification({
			notificationProps: {
				id: 'update-permission',
				title: 'Обновление доступов к группам',
				message: 'Обновление доступов к группам в процессе...',
			},
		});

		updatePermissionMutation({
			login: operator?.login ?? 'aktau.aues',
			uuidListGroup: checkedKeys.map((key) => key.toString()),
		});
	};

	return (
		<>
			<AdminLayoutHeaderPortal>
				<Group justify="space-between">
					<HeaderTitle
						title={`Доступы к группам ${operator?.login}`}
						href={`/operators`}
					/>
					<Button onClick={handleSave}>Сохранить</Button>
				</Group>
			</AdminLayoutHeaderPortal>
			<MeterTypeTabs
				path={`operators/${meterType}/group-permission`}
				finalPath={`operators/meterType/group-permission/${operatorId}`}
			/>
			<Paper p="md" h={'calc(100vh - 160px)'}>
				{operator?.login && (
					<OperatorGroupPermissionTree login={operator?.login} />
				)}
			</Paper>
		</>
	);
};
